import {
  SubjectCategory,
  ExamTermType,
  MatricBoard,
  EnterMarkItemDto,
} from '@school-os/shared-types';

export class CreateSubjectDto {
  code!: string;
  name!: string;
  urduName!: string;
  category!: SubjectCategory;
  gradeTier!: string;
  defaultMaxMarks!: number;
  passMarks!: number;
  hasPractical?: boolean;
  practicalMaxMarks?: number;
}

export class CreateExamTermDto {
  campusId!: string;
  name!: string;
  termType!: ExamTermType;
  sessionYear!: string;
  startDate!: string;
  endDate!: string;
}

export class BulkEnterMarksRequestDto {
  examTermId!: string;
  subjectId!: string;
  sectionId!: string;
  marks!: EnterMarkItemDto[];
}

export class RegisterBiseCandidateDto {
  campusId!: string;
  studentId!: string;
  biseBoard?: MatricBoard;
  registrationNo!: string;
  rollNumber!: string;
  examYear!: string;
  stream!: string;
  examCenterName!: string;
  examCenterCode!: string;
}

export class IngestGazetteDto {
  examYear!: string;
  gazetteRawText!: string;
  biseBoard?: MatricBoard;
}
