import { NextResponse } from 'next/server';
import { prisma, ensureSeeded } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();

    const today = new Date().toISOString().split('T')[0];

    const [
      studentCount,
      invoices,
      transactions,
      todayAttendance,
      recentNotices,
      pendingAdmissions,
      whatsappLogsCount,
    ] = await Promise.all([
      prisma.student.count({ where: { status: 'Active' } }),
      prisma.feeInvoice.findMany(),
      prisma.financeTransaction.findMany(),
      prisma.attendanceRecord.findMany({ where: { date: today } }),
      prisma.notice.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.admissionApplication.count({ where: { status: 'Pending' } }),
      prisma.whatsAppLog.count(),
    ]);

    const totalReceivableFee = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const paidInvoices = invoices.filter((i) => i.status === 'Paid');
    const unpaidInvoices = invoices.filter((i) => i.status !== 'Paid');
    const monthlyFeesCollection = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalRemainingBalance = unpaidInvoices.reduce((sum, inv) => sum + inv.amount, 0);

    const monthlyExpenses = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
    const monthlyIncome = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0);

    const pendingAnnualCharges = invoices
      .filter((i) => i.status !== 'Paid' && i.feeType.toLowerCase().includes('annual'))
      .reduce((sum, inv) => sum + inv.amount, 0);

    const totalInvoices = invoices.length;
    const paidCount = paidInvoices.length;
    const unpaidCount = unpaidInvoices.length;
    const paidPct = totalInvoices > 0 ? Math.round((paidCount / totalInvoices) * 1000) / 10 : 0;
    const unpaidPct = totalInvoices > 0 ? Math.round((unpaidCount / totalInvoices) * 1000) / 10 : 0;

    const presentCount = todayAttendance.filter((a) => a.status === 'Present').length;
    const lateCount = todayAttendance.filter((a) => a.status === 'Late').length;
    const absentCount = todayAttendance.filter((a) => a.status === 'Absent').length;
    const halfDayCount = todayAttendance.filter((a) => a.status === 'HalfDay').length;
    const totalMarked = todayAttendance.length;

    const pct = (n: number) =>
      totalMarked > 0 ? ((n / totalMarked) * 100).toFixed(2) : '0.00';

    return NextResponse.json({
      success: true,
      kpis: {
        totalReceivableFee,
        monthlyFeesCollection,
        totalRemainingBalance,
        monthlyExpenses,
        monthlyIncome,
        studentCount,
        pendingAnnualCharges,
        pendingAdmissions,
        whatsappLogsCount,
      },
      feesOverview: {
        totalInvoices,
        paidCount,
        unpaidCount,
        paidPct,
        unpaidPct,
      },
      attendanceToday: {
        date: today,
        totalMarked,
        presentCount,
        lateCount,
        absentCount,
        halfDayCount,
        presentPct: pct(presentCount),
        latePct: pct(lateCount),
        absentPct: pct(absentCount),
        halfDayPct: pct(halfDayCount),
      },
      recentNotices,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to load dashboard' },
      { status: 500 }
    );
  }
}
