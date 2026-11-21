import { Injectable, BadRequestException } from '@nestjs/common';
import {
  MatricBoard,
  StudentExamStatus,
  GazetteEntryDto,
  GazetteParseResultDto,
} from '@school-os/shared-types';

@Injectable()
export class BiseGazetteParserService {
  /**
   * Ingests and parses raw BISE Lahore / Punjab Board examination gazette data.
   */
  parseGazette(
    rawText: string,
    examYear: string = '2026',
    board: MatricBoard = MatricBoard.BISE_LAHORE
  ): GazetteParseResultDto {
    if (!rawText || rawText.trim().length === 0) {
      throw new BadRequestException('Gazette raw text input cannot be empty');
    }

    const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
    const entries: GazetteEntryDto[] = [];

    let totalPassed = 0;
    let totalFailed = 0;
    let totalCompartments = 0;

    for (const line of lines) {
      // Ignore header lines or metadata banners
      if (
        line.startsWith('BOARD OF INTERMEDIATE') ||
        line.startsWith('SECONDARY EDUCATION') ||
        line.startsWith('ROLL NO') ||
        line.startsWith('PAGE')
      ) {
        continue;
      }

      const parsed = this.parseLine(line);
      if (parsed) {
        entries.push(parsed);
        if (parsed.resultStatus === StudentExamStatus.PASS) {
          totalPassed++;
        } else if (parsed.resultStatus === StudentExamStatus.COMPARTMENT) {
          totalCompartments++;
        } else {
          totalFailed++;
        }
      }
    }

    const totalEntries = entries.length;
    const passPercentage =
      totalEntries > 0 ? Math.round((totalPassed / totalEntries) * 10000) / 100 : 0;

    return {
      examYear,
      board,
      totalEntriesParsed: totalEntries,
      totalPassed,
      totalFailed,
      totalCompartments,
      passPercentage,
      entries,
    };
  }

  /**
   * Parses an individual line into structured GazetteEntryDto.
   */
  private parseLine(line: string): GazetteEntryDto | null {
    // 1. Matches Pass format: [RollNo] [Candidate Name] [Marks] [Grade] [Status]
    // Example: 582910 ALI RAZA CHAUDHRY 1042 A+ PASS
    const passRegex = /^(\d{5,8})\s+(.+?)\s+(\d{3,4})\s+([A-F][+]?)\s+(PASS|PASSED)$/i;
    const passMatch = line.match(passRegex);

    if (passMatch) {
      const rollNumber = passMatch[1];
      const candidateName = passMatch[2].trim();
      const totalMarksObtained = parseFloat(passMatch[3]);
      const grade = passMatch[4].toUpperCase();

      return {
        rollNumber,
        candidateName,
        totalMarksObtained,
        maxMarks: 1100,
        grade,
        resultStatus: StudentExamStatus.PASS,
        failedSubjects: [],
      };
    }

    // 2. Matches Compartment / Supply format: [RollNo] [Candidate Name] COMP(PHY,CHM) [Status]
    // Example: 582912 ZAIN UL ABIDEEN COMP(PHY) FAIL or COMPARTMENT
    const compRegex = /^(\d{5,8})\s+(.+?)\s+COMP\((.+?)\)\s+(COMPARTMENT|FAIL|SUPPLY)?$/i;
    const compMatch = line.match(compRegex);

    if (compMatch) {
      const rollNumber = compMatch[1];
      const candidateName = compMatch[2].trim();
      const failedSubjects = compMatch[3].split(',').map((s) => s.trim().toUpperCase());

      return {
        rollNumber,
        candidateName,
        totalMarksObtained: 0,
        maxMarks: 1100,
        grade: 'F',
        resultStatus: StudentExamStatus.COMPARTMENT,
        failedSubjects,
      };
    }

    // 3. Matches Full Failure / Absent format: [RollNo] [Candidate Name] [Marks/Status] [FAIL/ABSENT]
    // Example: 582915 BILAL KHAN R/A ABSENT or 582916 SAAD MALIK 320 F FAIL
    const failRegex = /^(\d{5,8})\s+(.+?)\s+(?:(\d{1,4})\s+)?([A-F]|R\/A)?\s+(FAIL|ABSENT)$/i;
    const failMatch = line.match(failRegex);

    if (failMatch) {
      const rollNumber = failMatch[1];
      const candidateName = failMatch[2].trim();
      const marks = failMatch[3] ? parseFloat(failMatch[3]) : 0;
      const statusWord = failMatch[5].toUpperCase();

      return {
        rollNumber,
        candidateName,
        totalMarksObtained: marks,
        maxMarks: 1100,
        grade: 'F',
        resultStatus: statusWord === 'ABSENT' ? StudentExamStatus.ABSENT : StudentExamStatus.FAIL,
        failedSubjects: ['ALL'],
      };
    }

    // 4. Token-based fallback parser
    const tokens = line.split(/\s+/);
    if (tokens.length >= 3 && /^\d{5,8}$/.test(tokens[0])) {
      const rollNumber = tokens[0];
      const lastToken = tokens[tokens.length - 1].toUpperCase();
      const isPass = lastToken === 'PASS' || lastToken === 'PASSED';
      const candidateName = tokens.slice(1, -2).join(' ');
      const marks = parseFloat(tokens[tokens.length - 2]) || 0;

      return {
        rollNumber,
        candidateName: candidateName || 'Unknown Candidate',
        totalMarksObtained: marks,
        maxMarks: 1100,
        grade: isPass ? (marks >= 880 ? 'A+' : marks >= 770 ? 'A' : marks >= 660 ? 'B' : 'C') : 'F',
        resultStatus: isPass ? StudentExamStatus.PASS : StudentExamStatus.FAIL,
        failedSubjects: isPass ? [] : ['UNKNOWN'],
      };
    }

    return null;
  }
}
