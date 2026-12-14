import { Award, CheckCircle2, Info, ShieldAlert, XCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { getFieldActionOption } from '@/constants/report';
import { PRIORITY_META, STATUS_META } from '@/data/mockReports';
import type {
  ImpactLevel,
  PriorityLevel,
  Report,
  VerificationPayload,
} from '@/types/report';
import { cn } from '@/utils/cn';
import {
  BASE_POINTS_BY_PRIORITY,
  getTotalContributionPoints,
} from '@/utils/reportPoints';

interface VerificationFormProps {
  report: Report;
  onSubmitVerification: (payload: VerificationPayload) => void;
}

const IMPACT_BY_PRIORITY: Record<PriorityLevel, ImpactLevel> = {
  low: 'small',
  medium: 'medium',
  high: 'large',
  emergency: 'large',
};

const POINT_PRESETS = [10, 15, 20, 30] as const;
const BONUS_PRESETS = [0, 5, 10, 15] as const;

export function VerificationForm({
  report,
  onSubmitVerification,
}: VerificationFormProps) {
  const initialPriority = report.verifiedPriority ?? report.submittedPriority;
  const fieldActionInfo = getFieldActionOption(report.fieldAction);
  const canReceiveBonus = report.fieldAction === 'resolved';
  const storedBonus = report.fieldBonusPoints ?? 0;
  const initialBasePoints =
    report.points !== undefined
      ? Math.max(0, report.points - storedBonus)
      : BASE_POINTS_BY_PRIORITY[initialPriority];
  const [verifiedPriority, setVerifiedPriority] =
    useState<PriorityLevel>(initialPriority);
  const [pointsInput, setPointsInput] = useState<string>(
    String(initialBasePoints),
  );
  const [pointsEditedManually, setPointsEditedManually] = useState(
    report.points !== undefined,
  );
  const [bonusInput, setBonusInput] = useState<string>(
    canReceiveBonus ? String(storedBonus) : '0',
  );
  const [verificationNote, setVerificationNote] = useState<string>(
    report.verificationNote ?? '',
  );
  const [formError, setFormError] = useState<string | null>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const isEmergency = verifiedPriority === 'emergency';
  const isAlreadyApproved =
    report.status === 'approved' ||
    report.status === 'in_progress' ||
    report.status === 'completed';
  const numericPointsInput = Number(pointsInput);
  const numericBonusInput = Number(bonusInput);
  const effectiveBonus =
    canReceiveBonus && Number.isFinite(numericBonusInput)
      ? Math.max(0, numericBonusInput)
      : 0;
  const projectedTotalPoints = getTotalContributionPoints(
    Number.isFinite(numericPointsInput) ? numericPointsInput : 0,
    effectiveBonus,
  );

  const handlePriorityChange = (nextPriority: PriorityLevel) => {
    setVerifiedPriority(nextPriority);
    if (!pointsEditedManually) {
      setPointsInput(String(BASE_POINTS_BY_PRIORITY[nextPriority]));
    }
  };

  const handleSelectPointPreset = (pts: number) => {
    setPointsInput(String(pts));
    setPointsEditedManually(true);
    setFormError(null);
  };

  const handleApprove = () => {
    setFormError(null);
    const parsedPoints = Number(pointsInput);
    if (
      pointsInput.trim() === '' ||
      Number.isNaN(parsedPoints) ||
      parsedPoints < 0 ||
      parsedPoints > 100
    ) {
      setFormError('Masukkan poin dasar antara 0 hingga 100.');
      return;
    }

    const parsedBonus = canReceiveBonus ? Number(bonusInput) : 0;
    if (
      canReceiveBonus &&
      (bonusInput.trim() === '' ||
        Number.isNaN(parsedBonus) ||
        parsedBonus < 0 ||
        parsedBonus > 100)
    ) {
      setFormError('Masukkan bonus antara 0 hingga 100 poin.');
      return;
    }

    if (parsedPoints + parsedBonus > 100) {
      setFormError('Total poin dasar dan bonus tidak boleh melebihi 100 poin.');
      return;
    }

    onSubmitVerification({
      decision: 'approve',
      verifiedPriority,
      impact: IMPACT_BY_PRIORITY[verifiedPriority],
      basePoints: parsedPoints,
      bonusPoints: parsedBonus,
      verificationNote: verificationNote.trim(),
      followUpAction: 'action_required',
    });
  };

  const handleReject = () => {
    setFormError(null);
    if (verificationNote.trim().length < 5) {
      setFormError(
        'Untuk menolak laporan, tulis alasan singkat (minimal 5 karakter) pada Catatan Kagud.',
      );
      noteRef.current?.focus();
      return;
    }

    onSubmitVerification({
      decision: 'reject',
      verifiedPriority,
      impact: 'small',
      basePoints: 0,
      bonusPoints: 0,
      verificationNote: verificationNote.trim(),
      followUpAction: 'none',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Persetujuan Kepala Gudang</CardTitle>
        <p className="mt-0.5 text-xs text-neutral-dark/65">
          Pilih prioritas &amp; poin kontribusi, lalu klik{' '}
          <strong className="font-semibold text-neutral-dark">
            Setujui Laporan
          </strong>
          .
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {report.status !== 'pending' ? (
          <div className="rounded-xl border border-border bg-background/80 px-3.5 py-2.5 text-xs text-neutral-dark/80">
            Status saat ini:{' '}
            <strong className="font-semibold text-neutral-dark">
              {STATUS_META[report.status].label}
            </strong>
            {isAlreadyApproved ? (
              <span className="font-mono font-semibold text-primary-dark">
                {' '}
                · {report.points ?? 0} poin
              </span>
            ) : null}
          </div>
        ) : null}

        {fieldActionInfo ? (
          <div
            className={cn(
              'flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed',
              canReceiveBonus
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-border bg-background/80 text-neutral-dark/75',
            )}
          >
            {canReceiveBonus ? (
              <Award
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-neutral-dark/50"
                aria-hidden="true"
              />
            )}
            <p>
              Aksi pelapor:{' '}
              <strong className="font-semibold">{fieldActionInfo.label}</strong>
              .{' '}
              {canReceiveBonus
                ? 'Temuan sudah diselesaikan di lapangan. Anda dapat memberikan bonus poin secara manual di bawah ini.'
                : fieldActionInfo.description}
            </p>
          </div>
        ) : null}

        {/* 1. Prioritas Penanganan */}
        <div className="space-y-2">
          <span className="block text-sm font-medium text-neutral-dark">
            Prioritas Penanganan
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(['low', 'medium', 'high', 'emergency'] as const).map((level) => {
              const meta = PRIORITY_META[level];
              const selected = verifiedPriority === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => handlePriorityChange(level)}
                  className={cn(
                    'flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                    selected
                      ? cn(
                          meta.accentBorder,
                          'text-neutral-dark ring-1 ring-neutral-dark/15',
                        )
                      : 'border-border bg-surface text-neutral-dark/75 hover:bg-background',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-2 w-2 shrink-0 rounded-full',
                      meta.dotClass,
                    )}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          {isEmergency ? (
            <div
              role="note"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-900"
            >
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                aria-hidden="true"
              />
              <p>
                Prioritas Darurat membutuhkan penanganan keselamatan di lapangan
                sesegera mungkin.
              </p>
            </div>
          ) : null}
        </div>

        {/* 2. Poin Kontribusi */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="verification-points"
              className="block text-sm font-medium text-neutral-dark"
            >
              Poin Kontribusi Dasar
            </label>
            <span className="text-[11px] text-neutral-dark/55">
              Ditentukan Kagud
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {POINT_PRESETS.map((preset) => {
              const isSelected = Number(pointsInput) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSelectPointPreset(preset)}
                  className={cn(
                    'min-h-[38px] rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-dark',
                    isSelected
                      ? 'border-primary-dark bg-primary/20 text-primary-dark'
                      : 'border-border bg-surface text-neutral-dark/75 hover:bg-background',
                  )}
                >
                  +{preset}
                </button>
              );
            })}

            <div className="relative flex min-w-[100px] flex-1 items-center">
              <Award
                className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-dark/45"
                aria-hidden="true"
              />
              <input
                id="verification-points"
                type="number"
                min={0}
                max={100}
                step={5}
                value={pointsInput}
                onChange={(event) => {
                  setPointsInput(event.target.value);
                  setPointsEditedManually(true);
                  setFormError(null);
                }}
                aria-label="Nilai poin dasar kontribusi"
                className="min-h-[38px] w-full rounded-xl border border-border bg-surface py-1.5 pl-9 pr-3 font-mono text-sm tabular-nums text-neutral-dark focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {canReceiveBonus ? (
            <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="verification-bonus"
                  className="block text-sm font-medium text-emerald-950"
                >
                  Bonus Aksi Lapangan
                </label>
                <span className="text-[11px] font-medium text-emerald-800">
                  Manual oleh Kagud
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {BONUS_PRESETS.map((preset) => {
                  const isSelected = Number(bonusInput) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setBonusInput(String(preset));
                        setFormError(null);
                      }}
                      className={cn(
                        'min-h-[38px] rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700',
                        isSelected
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-emerald-200 bg-surface text-emerald-900 hover:bg-emerald-100',
                      )}
                    >
                      +{preset}
                    </button>
                  );
                })}

                <div className="relative flex min-w-[100px] flex-1 items-center">
                  <Award
                    className="pointer-events-none absolute left-3 h-4 w-4 text-emerald-700/60"
                    aria-hidden="true"
                  />
                  <input
                    id="verification-bonus"
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    value={bonusInput}
                    onChange={(event) => {
                      setBonusInput(event.target.value);
                      setFormError(null);
                    }}
                    aria-label="Nilai bonus aksi lapangan"
                    className="min-h-[38px] w-full rounded-xl border border-emerald-200 bg-surface py-1.5 pl-9 pr-3 font-mono text-sm tabular-nums text-emerald-950 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-emerald-800">
                Pelapor menandai temuan sudah diselesaikan. Besaran bonus
                sepenuhnya ditentukan Kagud; tidak ada bonus otomatis.
              </p>
            </div>
          ) : null}

          <p className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-dark/75">
            <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Total poin kontribusi:{' '}
              <span className="font-mono font-semibold tabular-nums text-primary-dark">
                {projectedTotalPoints}
              </span>{' '}
              poin
              {effectiveBonus > 0
                ? ` (dasar ${Number.isFinite(numericPointsInput) ? numericPointsInput : 0} + bonus ${effectiveBonus})`
                : ''}
            </span>
          </p>
        </div>

        {/* 3. Catatan Kagud */}
        <div className="space-y-1.5">
          <label
            htmlFor="verification-note"
            className="block text-sm font-medium text-neutral-dark"
          >
            Catatan Kagud{' '}
            <span className="text-xs font-normal text-neutral-dark/55">
              (Opsional saat menyetujui, wajib saat menolak)
            </span>
          </label>
          <textarea
            ref={noteRef}
            id="verification-note"
            rows={2}
            value={verificationNote}
            onChange={(event) => {
              setVerificationNote(event.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Tambahkan arahan singkat atau alasan penolakan..."
            className="w-full resize-y rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-neutral-dark placeholder:text-neutral-dark/40 focus:border-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {formError}
          </p>
        ) : null}

        {/* Tombol Aksi Langsung */}
        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={handleApprove}
            leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            className="flex-1"
          >
            {isAlreadyApproved ? 'Simpan Perubahan' : 'Setujui Laporan'}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleReject}
            leftIcon={
              <XCircle className="h-4 w-4 text-red-700" aria-hidden="true" />
            }
            className="border-red-200 text-red-800 hover:bg-red-50 hover:text-red-900"
          >
            Tolak
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
