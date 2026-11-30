import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-[#EAE4D8] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-sm text-[#586A60]">
              PetConnect bridges compassionate adopters with shelters and pet owners through
              transparent profiles and lifestyle-based pet matching.
            </p>
          </div>
          <div>
            <h4 className="font-heading text-sm font-semibold text-[#24352C]">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#586A60]">
              <li>
                <Link to={APP_ROUTES.PETS} className="hover:text-[#36745B]">
                  Browse Pets
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.FIND_MY_PET} className="hover:text-[#36745B]">
                  Find My Pet
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.HOW_IT_WORKS} className="hover:text-[#36745B]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.ABOUT} className="hover:text-[#36745B]">
                  About Us
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading text-sm font-semibold text-[#24352C]">Get Started</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#586A60]">
              <li>
                <Link to={APP_ROUTES.LOGIN} className="hover:text-[#36745B]">
                  Login
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.REGISTER} className="hover:text-[#36745B]">
                  Register as Adopter
                </Link>
              </li>
              <li>
                <Link to={APP_ROUTES.REGISTER} className="hover:text-[#36745B]">
                  Register as Shelter
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-[#EAE4D8] pt-6 text-center text-xs text-[#7D8C83]">
          © {new Date().getFullYear()} PetConnect – Intelligent Pet Adoption Platform. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
