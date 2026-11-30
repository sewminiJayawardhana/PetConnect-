import { CheckCircle2, ClipboardList, HeartHandshake, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';

export function HowItWorksPage() {
  const steps = [
    {
      icon: Sparkles,
      title: '1. Complete the Lifestyle Questionnaire',
      desc: 'Tell us about your home type, daily schedule, experience, and household members so we can highlight compatible dogs and cats.',
    },
    {
      icon: ClipboardList,
      title: '2. Submit an Adoption Application',
      desc: 'Choose a pet you connect with and submit an application. Your details are sent directly to the pet provider for review.',
    },
    {
      icon: CheckCircle2,
      title: '3. Provider Review & Meet-and-Greet',
      desc: 'The shelter or owner reviews your application, moves it to Under Review, and arranges a visit or video call.',
    },
    {
      icon: HeartHandshake,
      title: '4. Confirm Handover & Welcome Home',
      desc: 'Once approved and the handover is completed, the provider confirms the adoption and the pet is marked Adopted.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="font-heading text-3xl font-bold text-[#24352C] sm:text-4xl">
          How PetConnect Works
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[#586A60] sm:text-base">
          Our structured adoption process helps ensure every pet finds a safe, loving, and
          well-matched home.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {steps.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.title}
              className="rounded-2xl border border-[#EAE4D8] bg-white p-6 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5EFE7] text-[#36745B]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-heading text-lg font-semibold text-[#24352C]">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#586A60]">{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button size="lg" asChild>
          <Link to={APP_ROUTES.FIND_MY_PET}>Start Lifestyle Questionnaire</Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link to={APP_ROUTES.PETS}>Browse All Pets</Link>
        </Button>
      </div>
    </div>
  );
}
