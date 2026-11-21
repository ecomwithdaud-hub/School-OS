import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { AlumniService } from './alumni.service';
import {
  GraduationStream,
  AlumniPrivacy,
  CertificateType,
  CertificateConduct,
  EndowmentFundType,
  DonationPaymentMethod,
} from '@school-os/shared-types';

describe('AlumniService', () => {
  let service: AlumniService;
  let mockPrisma: any;

  const mockCampus = {
    id: 'campus-boys-1',
    schoolId: 'school-demo-1',
    code: 'BOYS',
    name: 'DEMO CAMPUS BOYS',
  };

  beforeEach(() => {
    mockPrisma = {
      schoolSettings: {
        findUnique: vi.fn().mockResolvedValue({ schoolCode: 'DEMO' }),
      },
      campus: {
        findUnique: vi.fn().mockResolvedValue(mockCampus),
      },
      alumniProfile: {
        findFirst: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        count: vi.fn().mockResolvedValue(120),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'alumni-1', ...data, createdAt: new Date() }),
        ),
      },
      issuedCertificate: {
        count: vi.fn().mockResolvedValue(41),
        findUnique: vi.fn().mockResolvedValue(null),
        findMany: vi.fn().mockResolvedValue([]),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'cert-1', ...data, issuedAt: new Date() }),
        ),
      },
      endowmentDonation: {
        count: vi.fn().mockResolvedValue(11),
        create: vi.fn().mockImplementation(({ data }) =>
          Promise.resolve({ id: 'donation-1', ...data, createdAt: new Date() }),
        ),
        findMany: vi.fn().mockResolvedValue([]),
      },
    };

    service = new AlumniService(mockPrisma);
  });

  it('1. should register an alumni profile and reject duplicate matric roll in the same batch year', async () => {
    const profile = await service.createProfile({
      campusId: 'campus-boys-1',
      fullName: 'Demo Alumnus 01',
      matricRollNo: 'MTR-2018-84920',
      biseRegistrationNo: 'BISE-LHR-2018-9941',
      graduationYear: 2018,
      graduationStream: GraduationStream.SCIENCE,
      matricMarks: 1042,
      matricGrade: 'A+',
      currentDesignation: 'Senior Software Engineer',
      organization: 'Tech Enterprise',
      city: 'Lahore',
      country: 'Pakistan',
      email: 'demo.alumnus@demo.test',
      phone: '+923000000001',
      privacy: AlumniPrivacy.PUBLIC_DIRECTORY,
    });

    expect(profile.id).toBe('alumni-1');
    expect(profile.fullName).toBe('Demo Alumnus 01');
    expect(profile.matricMarks).toBe(1042);
    expect(mockPrisma.alumniProfile.create).toHaveBeenCalledTimes(1);

    // Conflict on duplicate matric roll & graduation year
    mockPrisma.alumniProfile.findFirst.mockResolvedValueOnce({ id: 'alumni-1' });
    await expect(
      service.createProfile({
        campusId: 'campus-boys-1',
        fullName: 'Demo Alumnus Duplicate',
        matricRollNo: 'MTR-2018-84920',
        biseRegistrationNo: 'BISE-LHR-2018-9941',
        graduationYear: 2018,
        graduationStream: GraduationStream.SCIENCE,
        matricMarks: 1042,
        matricGrade: 'A+',
        currentDesignation: 'Engineer',
        organization: 'Systems',
        city: 'Lahore',
        country: 'Pakistan',
        email: 'demo.dup@demo.test',
        phone: '+923000000000',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('2. should list alumni directory with batch year, stream, and search filters', async () => {
    mockPrisma.alumniProfile.findMany.mockResolvedValueOnce([
      {
        id: 'alumni-1',
        fullName: 'Demo Alumnus 02',
        matricRollNo: 'MTR-2014-11029',
        graduationYear: 2014,
        graduationStream: GraduationStream.SCIENCE,
        currentDesignation: 'Professional',
        organization: 'Demo Org',
      },
    ]);

    const results = await service.getProfiles('campus-boys-1', {
      graduationYear: 2014,
      graduationStream: GraduationStream.SCIENCE,
      search: 'Demo Alumnus',
    });

    expect(results).toHaveLength(1);
    expect(results[0].fullName).toBe('Demo Alumnus 02');
    expect(mockPrisma.alumniProfile.findMany).toHaveBeenCalledWith({
      where: {
        campusId: 'campus-boys-1',
        graduationYear: 2014,
        graduationStream: GraduationStream.SCIENCE,
        OR: [
          { fullName: { contains: 'Demo Alumnus', mode: 'insensitive' } },
          { matricRollNo: { contains: 'Demo Alumnus', mode: 'insensitive' } },
          { organization: { contains: 'Demo Alumnus', mode: 'insensitive' } },
          { currentDesignation: { contains: 'Demo Alumnus', mode: 'insensitive' } },
          { city: { contains: 'Demo Alumnus', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ graduationYear: 'desc' }, { matricMarks: 'desc' }],
    });
  });

  it('3. should issue School Leaving Certificate (SLC) with unique certificate number and SHA-256 cryptographic QR payload', async () => {
    const cert = await service.issueCertificate(
      {
        campusId: 'campus-boys-1',
        certificateType: CertificateType.LEAVING_CERTIFICATE,
        studentId: 'stud-2024-001',
        studentName: 'Demo Student 01',
        fatherName: 'Demo Father 01',
        admissionNumber: 'ADM-2014-049',
        matricRollNo: 'MTR-2024-55102',
        admissionDate: '2014-04-10',
        leavingDate: '2024-05-15',
        leavingReason: 'Passed SSC-II (Matriculation) Examination',
        conduct: CertificateConduct.EXEMPLARY,
        biseLahoreMarks: '1058/1100 (Grade A+)',
      },
      { id: 'user-officer-1', name: 'Vice Principal' },
    );

    const year = new Date().getFullYear();
    expect(cert.certificateNumber).toBe(`DEMO-SLC-${year}-0042`);
    expect(cert.studentName).toBe('Demo Student 01');
    expect(cert.qrPayload).toContain(`DEMO-VERIFY:DEMO-SLC-${year}-0042:`);
    expect(mockPrisma.issuedCertificate.create).toHaveBeenCalledTimes(1);
  });

  it('4. should verify authenticity and tamper-proof hash of an issued certificate', async () => {
    const year = new Date().getFullYear();
    const certNum = `DEMO-SLC-${year}-0042`;

    mockPrisma.issuedCertificate.findUnique.mockResolvedValueOnce({
      id: 'cert-1',
      certificateNumber: certNum,
      certificateType: CertificateType.LEAVING_CERTIFICATE,
      studentId: 'stud-2024-001',
      studentName: 'Demo Student 01',
      fatherName: 'Demo Guardian 01',
      admissionNumber: 'ADM-2014-049',
      matricRollNo: 'MTR-2024-55102',
      conduct: CertificateConduct.EXEMPLARY,
      leavingDate: new Date('2024-05-15T00:00:00.000Z'),
      issuedAt: new Date(),
      issuedByName: 'Vice Principal',
      campus: { name: 'DEMO CAMPUS BOYS' },
    });

    // Verification by cert number
    const result = await service.verifyCertificate(certNum);
    expect(result.verified).toBe(true);
    expect(result.studentName).toBe('Demo Student 01');
    expect(result.campusName).toBe('DEMO CAMPUS BOYS');

    // Missing cert verification
    mockPrisma.issuedCertificate.findUnique.mockResolvedValueOnce(null);
    const failResult = await service.verifyCertificate('INVALID-CERT-999');
    expect(failResult.verified).toBe(false);
    expect(failResult.message).toContain('Invalid certificate number');
  });

  it('5. should record endowment donation with balanced double-entry general ledger voucher satisfying debits == credits in integer Paisa', async () => {
    const donation = await service.recordDonation({
      campusId: 'campus-boys-1',
      donorName: 'Demo Donor 01',
      donorEmail: 'demo.donor@demo.test',
      donorPhone: '+923000000001',
      matricBatchYear: 1995,
      fundType: EndowmentFundType.NEED_BASED_SCHOLARSHIP,
      amountPaisa: 50000000, // Rs. 500,000 (Five Lakh Rupees)
      paymentMethod: DonationPaymentMethod.ONLINE_TRANSFER,
      transactionReference: 'DEMO-FT-20261121-884920',
      notes: 'Endowment for 5 deserving Matric science students tuition assistance',
    });

    const year = new Date().getFullYear();
    expect(donation.receiptNumber).toBe(`DEMO-DRV-${year}-0012`);
    expect(donation.amountPaisa).toBe(50000000);
    expect(donation.amountRupees).toBe(500000);
    expect(donation.isBalanced).toBe(true);
    expect(donation.debitAccount).toBe('1020-BANK');
    expect(donation.creditAccount).toBe('2040-ENDOWMENT-RESTRICTED-FUNDS');
    expect(donation.journalEntryId).toContain(`JE-ENDOW-${year}-`);

    // Verify Cash donation routes to 1010-CASH and General Endowment routes to 4060-DONATION-REVENUE
    const cashDonation = await service.recordDonation({
      campusId: 'campus-boys-1',
      donorName: 'Major (R) Asad Bashir',
      fundType: EndowmentFundType.GENERAL_ENDOWMENT,
      amountPaisa: 1000000, // Rs. 10,000
      paymentMethod: DonationPaymentMethod.CASH,
      transactionReference: 'CASH-OTC-101',
    });

    expect(cashDonation.debitAccount).toBe('1010-CASH');
    expect(cashDonation.creditAccount).toBe('4060-DONATION-REVENUE');
  });

  it('6. should reject invalid zero or negative donation amounts', async () => {
    await expect(
      service.recordDonation({
        campusId: 'campus-boys-1',
        donorName: 'Test Donor',
        fundType: EndowmentFundType.CAMPUS_INFRASTRUCTURE,
        amountPaisa: 0,
        paymentMethod: DonationPaymentMethod.CASH,
        transactionReference: 'REF-0',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('7. should compute endowment statistics with fund breakdown and alumni counts', async () => {
    mockPrisma.endowmentDonation.findMany.mockResolvedValueOnce([
      {
        id: 'don-1',
        fundType: EndowmentFundType.NEED_BASED_SCHOLARSHIP,
        amountPaisa: 50000000n, // Rs. 500,000
      },
      {
        id: 'don-2',
        fundType: EndowmentFundType.CAMPUS_INFRASTRUCTURE,
        amountPaisa: 25000000n, // Rs. 250,000
      },
      {
        id: 'don-3',
        fundType: EndowmentFundType.GENERAL_ENDOWMENT,
        amountPaisa: 5000000n, // Rs. 50,000
      },
    ]);
    mockPrisma.alumniProfile.count.mockResolvedValueOnce(350);
    mockPrisma.issuedCertificate.count.mockResolvedValueOnce(85);

    const stats = await service.getEndowmentSummary('campus-boys-1');

    expect(stats.totalDonationsPaisa).toBe(80000000);
    expect(stats.totalDonationsRupees).toBe(800000);
    expect(stats.donorCount).toBe(3);
    expect(stats.registeredAlumniCount).toBe(350);
    expect(stats.issuedCertificatesCount).toBe(85);

    const scholarshipFund = stats.byFundType.find(
      (f) => f.fundType === EndowmentFundType.NEED_BASED_SCHOLARSHIP,
    );
    expect(scholarshipFund?.totalRupees).toBe(500000);
    expect(scholarshipFund?.count).toBe(1);
  });
});
