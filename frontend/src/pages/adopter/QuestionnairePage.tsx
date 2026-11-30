import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock,
  Home,
  PawPrint,
  Ruler,
  Scissors,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { questionnaireSchema, type QuestionnaireFormValues } from '@/schemas/questionnaire.schema';
import { recommendationService } from '@/services/recommendation.service';

export function QuestionnairePage() {
  const navigate = useNavigate();
  const saved = recommendationService.getSavedQuestionnaire();
  const [step, setStep] = useState<1 | 2>(1);

  const { watch, setValue, handleSubmit, register } = useForm<QuestionnaireFormValues>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: saved ?? {
      preferredPetType: 'ANY',
      preferredAgeRange: 'ANY',
      preferredSize: 'ANY',
      homeType: 'APARTMENT',
      preferredEnergyLevel: 'MEDIUM',
      previousExperience: 'BEGINNER',
      hasChildren: false,
      hasOtherPets: false,
      dailyTimeAvailableHours: 2,
      preferredGroomingLevel: 'LOW',
    },
  });

  const values = watch();

  const onSubmit = (data: QuestionnaireFormValues) => {
    recommendationService.saveQuestionnaire(data);
    navigate(APP_ROUTES.RECOMMENDATIONS);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="font-heading text-3xl font-bold text-[#24352C] sm:text-4xl">
          Find a Pet That Matches Your Lifestyle
        </h1>
        <p className="mt-2 text-sm text-[#586A60]">
          Tell us about your home and daily routine to receive personalized pet matches.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-3xl border border-[#EAE4D8] bg-white p-6 shadow-sm sm:p-8"
      >
        {/* 3-Step Visual Stepper */}
        <div className="mb-8 flex items-center justify-center gap-4 sm:gap-8">
          {[
            { num: 1, label: 'Your Lifestyle' },
            { num: 2, label: 'Preferences' },
            { num: 3, label: 'Get Matches' },
          ].map((item, idx) => {
            const active = step === item.num;
            const completed = step > item.num;
            return (
              <div key={item.num} className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    active || completed
                      ? 'bg-[#36745B] text-white'
                      : 'bg-[#EAE4D8] text-[#7D8C83]'
                  }`}
                >
                  {completed ? <Check className="h-4 w-4" /> : item.num}
                </div>
                <span
                  className={`text-xs font-semibold sm:text-sm ${
                    active ? 'text-[#36745B]' : 'text-[#7D8C83]'
                  }`}
                >
                  {item.label}
                </span>
                {idx < 2 && <div className="hidden h-0.5 w-10 bg-[#EAE4D8] sm:block" />}
              </div>
            );
          })}
        </div>

        {step === 1 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {/* Home Type */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Home className="h-4 w-4 text-[#36745B]" />
                What type of home do you live in?
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: 'APARTMENT', label: 'Apartment' },
                  { val: 'HOUSE_WITH_GARDEN', label: 'House with garden' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() =>
                      setValue('homeType', opt.val as QuestionnaireFormValues['homeType'])
                    }
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      values.homeType === opt.val
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Award className="h-4 w-4 text-[#36745B]" />
                Previous pet care experience?
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: 'BEGINNER', label: 'Beginner' },
                  { val: 'EXPERIENCED', label: 'Experienced' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() =>
                      setValue(
                        'previousExperience',
                        opt.val as QuestionnaireFormValues['previousExperience']
                      )
                    }
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      values.previousExperience === opt.val
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Children */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Users className="h-4 w-4 text-[#36745B]" />
                Do you have children at home?
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: true, label: 'Yes' },
                  { val: false, label: 'No' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setValue('hasChildren', opt.val)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      values.hasChildren === opt.val
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Other Pets */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <PawPrint className="h-4 w-4 text-[#36745B]" />
                Do you have other pets at home?
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: true, label: 'Yes' },
                  { val: false, label: 'No' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setValue('hasOtherPets', opt.val)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      values.hasOtherPets === opt.val
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Time */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4 md:col-span-2">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Clock className="h-4 w-4 text-[#36745B]" />
                Daily time available for pet activities?
              </div>
              <select
                {...register('dailyTimeAvailableHours')}
                className="h-10 w-full rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]"
              >
                <option value={1}>Around 1 hour</option>
                <option value={2}>Around 2 hours</option>
                <option value={3}>3+ hours</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {/* Pet Type */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <PawPrint className="h-4 w-4 text-[#36745B]" />
                Preferred animal type
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['ANY', 'DOG', 'CAT'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setValue('preferredPetType', t)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                      values.preferredPetType === t
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {t === 'ANY' ? 'Any' : t === 'DOG' ? 'Dog' : 'Cat'}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Ruler className="h-4 w-4 text-[#36745B]" />
                Preferred pet size
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['ANY', 'SMALL', 'MEDIUM', 'LARGE'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setValue('preferredSize', s)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                      values.preferredSize === s
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {s === 'ANY' ? 'Any' : s.charAt(0) + s.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Energy */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Zap className="h-4 w-4 text-[#36745B]" />
                Preferred energy level
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['LOW', 'MEDIUM', 'HIGH'] as const).map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setValue('preferredEnergyLevel', e)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                      values.preferredEnergyLevel === e
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {e.charAt(0) + e.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Grooming */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                <Scissors className="h-4 w-4 text-[#36745B]" />
                Grooming level you can manage
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['LOW', 'MEDIUM', 'HIGH'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setValue('preferredGroomingLevel', g)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                      values.preferredGroomingLevel === g
                        ? 'border-[#36745B] bg-[#36745B] text-white'
                        : 'border-[#DDD6C7] bg-white text-[#24352C]'
                    }`}
                  >
                    {g.charAt(0) + g.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Age Range */}
            <div className="rounded-2xl bg-[#FAF7F2] p-4 md:col-span-2">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#24352C]">
                Preferred age range
              </div>
              <select
                {...register('preferredAgeRange')}
                className="h-10 w-full rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]"
              >
                <option value="ANY">Any Age</option>
                <option value="PUPPY_KITTEN">Puppy / Kitten (&lt; 1 year)</option>
                <option value="YOUNG">Young (1 – 3 years)</option>
                <option value="ADULT">Adult (3 – 6 years)</option>
                <option value="SENIOR">Senior (6+ years)</option>
              </select>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between">
          {step === 2 ? (
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          ) : (
            <div />
          )}

          {step === 1 ? (
            <Button type="button" size="lg" onClick={() => setStep(2)}>
              Next: Preferences
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" size="lg">
              <Sparkles className="h-4 w-4" />
              Show My Matches
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
