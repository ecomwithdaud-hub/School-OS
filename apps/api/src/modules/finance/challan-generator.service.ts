import { Injectable } from '@nestjs/common';
import { ChallanDocumentDto, Paisa, ChallanFeeLineDto } from '@school-os/shared-types';

@Injectable()
export class ChallanGeneratorService {
  /**
   * Converts integer paisa into Pakistani Rupees in words.
   * e.g., 650000 paisa -> "Rupees Six Thousand Five Hundred Only"
   */
  numberToWordsPKR(paisa: Paisa): string {
    const rupees = Math.floor(paisa / 100);
    if (rupees === 0) return 'Rupees Zero Only';

    const ones = [
      '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
      'Seventeen', 'Eighteen', 'Nineteen',
    ];
    const tens = [
      '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
    ];

    function convertGroup(n: number): string {
      let str = '';
      if (n >= 100) {
        str += ones[Math.floor(n / 100)] + ' Hundred ';
        n %= 100;
      }
      if (n >= 20) {
        str += tens[Math.floor(n / 20)] + ' ';
        n %= 20;
      }
      if (n > 0) {
        str += ones[n] + ' ';
      }
      return str.trim();
    }

    let remaining = rupees;
    let parts: string[] = [];

    // Crore (10,000,000)
    if (remaining >= 10000000) {
      const crore = Math.floor(remaining / 10000000);
      parts.push(convertGroup(crore) + ' Crore');
      remaining %= 10000000;
    }

    // Lakh (100,000)
    if (remaining >= 100000) {
      const lakh = Math.floor(remaining / 100000);
      parts.push(convertGroup(lakh) + ' Lakh');
      remaining %= 100000;
    }

    // Thousand (1,000)
    if (remaining >= 1000) {
      const thousand = Math.floor(remaining / 1000);
      parts.push(convertGroup(thousand) + ' Thousand');
      remaining %= 1000;
    }

    // Hundreds & remainder
    if (remaining > 0) {
      parts.push(convertGroup(remaining));
    }

    const words = parts.join(' ').replace(/\s+/g, ' ').trim();
    return `Rupees ${words} Only`;
  }

  /**
   * Returns Urdu translation and subtitle for standard school fee heads.
   */
  getUrduFeeTitle(code: string): string {
    const map: Record<string, string> = {
      TUITION: 'ماہانہ ٹیوشن فیس (Tuition Fee)',
      LAB: 'سائنس و کمپیوٹر لیب فیس (Lab Charges)',
      EXAM: 'امتحانی چارجز (Examination Fee)',
      ADMISSION: 'داخلہ فیس (Admission Fee)',
      SECURITY: 'قابل واپسی سیکیورٹی فیس (Security Deposit)',
      LATE: 'تاخیر سے ادائیگی کا جرمانہ (Late Payment Surcharge)',
      SIBLING_DISCOUNT: 'رعایت برائے بہن بھائی (Sibling Concession)',
      GENERATOR: 'جنریٹر و یوٹیلیٹی چارجز (Utility / Generator)',
    };
    return map[code.toUpperCase()] || `${code} فیس`;
  }

  /**
   * Builds the comprehensive 3-part Challan Document DTO.
   */
  buildChallanDocument(params: {
    challan: {
      id: string;
      challanNo: string;
      billingMonth: string;
      dueDate: Date | string;
      totalAmountPaisa: bigint | number;
      status: any;
      campus?: { name: string; address?: string | null };
      student: {
        id: string;
        admissionNo: string;
        fullName: string;
        family: { familyCode: string; guardians?: any[] };
        enrollments?: any[];
      };
      lines: Array<{
        title: string;
        amountPaisa: bigint | number;
        feeHead?: { code: string; name: string };
      }>;
    };
  }): ChallanDocumentDto {
    const { challan } = params;
    const dueDateObj = typeof challan.dueDate === 'string' ? new Date(challan.dueDate) : challan.dueDate;
    
    // Calculate validity date (10 days after due date)
    const validTillObj = new Date(dueDateObj);
    validTillObj.setDate(validTillObj.getDate() + 10);

    const issueDateStr = `${challan.billingMonth}-01`;
    const dueDateStr = dueDateObj.toISOString().split('T')[0];
    const validTillStr = validTillObj.toISOString().split('T')[0];

    // Find father / guardian name
    const fatherGuardian = challan.student.family.guardians?.find(
      (g: any) => g.relation === 'FATHER' || g.relation === 'LEGAL_GUARDIAN'
    );
    const fatherName = fatherGuardian?.user?.fullName || fatherGuardian?.user?.phone || 'Guardian / سرپرست';

    // Enrollment grade & section
    const activeEnrollment = challan.student.enrollments?.[0];
    const classGrade = activeEnrollment ? `Grade ${activeEnrollment.section.gradeTier}` : 'Primary / High';
    const sectionName = activeEnrollment ? `Section ${activeEnrollment.section.name}` : 'A';

    // Map fee lines
    let grossPaisa = 0;
    let discountPaisa = 0;

    const lines: ChallanFeeLineDto[] = challan.lines.map((l) => {
      const code = l.feeHead?.code || 'TUITION';
      const headName = l.feeHead?.name || l.title;
      const headNameUrdu = this.getUrduFeeTitle(code);
      const linePaisa = Number(l.amountPaisa);

      if (linePaisa < 0) {
        discountPaisa += Math.abs(linePaisa);
        return {
          headCode: code,
          headName,
          headNameUrdu,
          amountPaisa: 0,
          discountPaisa: Math.abs(linePaisa),
          netPaisa: linePaisa,
        };
      }

      grossPaisa += linePaisa;
      return {
        headCode: code,
        headName,
        headNameUrdu,
        amountPaisa: linePaisa,
        discountPaisa: 0,
        netPaisa: linePaisa,
      };
    });

    const netPayablePaisa = Number(challan.totalAmountPaisa);
    const lateFinePaisa = 30000; // Rs. 300 late fee fine
    const afterDueDatePaisa = netPayablePaisa + lateFinePaisa;

    // Barcode: Strip hyphens and wrap in asterisks
    const barcode = `*${challan.challanNo.replace(/[^A-Za-z0-9]/g, '')}*`;

    return {
      challanId: challan.id,
      challanNo: challan.challanNo,
      barcode,
      schoolName: 'Lahore Cantt Public High School',
      schoolNameUrdu: 'لاہور کینٹ پبلک ہائی اسکول',
      campusName: challan.campus?.name || 'Main Campus (Cantt)',
      campusAddress: challan.campus?.address || 'Street 5, Officers Colony, Cantt, Lahore',
      bankDetails: {
        bankName: 'Meezan Bank Ltd (The Premier Islamic Bank)',
        branchName: 'Cantonment Branch, Lahore (Br. Code: 0214)',
        accountTitle: 'Lahore Cantt Public High School Fee Collection',
        accountNumber: '0101-0103948291',
        iban: 'PK45MEZN0001010103948291',
      },
      studentDetails: {
        studentId: challan.student.id,
        admissionNo: challan.student.admissionNo,
        studentName: challan.student.fullName,
        fatherName,
        familyCode: challan.student.family.familyCode,
        classGrade,
        section: sectionName,
      },
      billingMonth: challan.billingMonth,
      issueDate: issueDateStr,
      dueDate: dueDateStr,
      validTillDate: validTillStr,
      lines,
      grossAmountPaisa: grossPaisa > 0 ? grossPaisa : netPayablePaisa,
      totalDiscountPaisa: discountPaisa,
      lateFeeFinePaisa: lateFinePaisa,
      payableBeforeDueDatePaisa: netPayablePaisa,
      payableAfterDueDatePaisa: afterDueDatePaisa,
      amountInWords: this.numberToWordsPKR(netPayablePaisa),
      status: challan.status,
      copies: ['BANK_COPY', 'SCHOOL_COPY', 'PARENT_COPY'],
      instructions: [
        'Payable at any branch of Meezan Bank Ltd nationwide or via 1Link ATMs & mobile banking apps.',
        'Payment can also be submitted at Campus Accounts Counter (08:00 AM to 02:00 PM).',
        'If paying via bank app / mobile wallet, please attach transfer screenshot in School OS portal.',
        'Late fee surcharge of Rs. 300 will be charged strictly after the due date.',
        'Bank teller must sign, stamp, and hand over the stamped Parent/Student copy to the depositor.',
      ],
    };
  }
}
