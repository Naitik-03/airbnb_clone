import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { propertyService } from '../services/property.service';
import toast from 'react-hot-toast';
import { FaAirbnb } from 'react-icons/fa';

import StepPropertyType from '../components/host/StepPropertyType';
import StepLocation from '../components/host/StepLocation';
import StepBasics from '../components/host/StepBasics';
import StepAmenities from '../components/host/StepAmenities';
import StepPhotos from '../components/host/StepPhotos';
import StepTitle from '../components/host/StepTitle';
import StepDescription from '../components/host/StepDescription';
import StepPricing from '../components/host/StepPricing';
import StepRules from '../components/host/StepRules';
import StepReview from '../components/host/StepReview';

const TOTAL_STEPS = 10;

const BecomeHost = () => {
  const { user, isAuthenticated, openLogin, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    property_type: 'house',
    place_type: 'entire_place',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    latitude: 18.7547,
    longitude: 73.4062,
    max_guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    amenity_ids: [1, 2, 3], // Wi-Fi, Workspace, Kitchen default
    category_ids: [1], // Icons/Standard
    images: [],
    title: '',
    description: '',
    price_per_night: 3500,
    cleaning_fee: 500,
    weekly_discount: 10,
    monthly_discount: 15,
    check_in_time: '14:00:00',
    check_out_time: '11:00:00',
    min_nights: 1,
    max_nights: 365,
    cancellation_policy: 'moderate',
    house_rules: ['No smoking inside the premises', 'Quiet hours from 10:00 PM to 7:00 AM'],
  });

  const updateFormData = (fields) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.property_type || !formData.place_type) {
          toast.error('Please select both a property type and place type.');
          return false;
        }
        return true;
      case 2:
        if (!formData.address_line1 || !formData.city || !formData.state || !formData.pincode) {
          toast.error('Please complete all required address fields (Street address, City, State, PIN).');
          return false;
        }
        return true;
      case 3:
        if (!formData.max_guests || formData.max_guests < 1) {
          toast.error('Minimum 1 guest capacity is required.');
          return false;
        }
        return true;
      case 4:
        return true;
      case 5:
        if (!formData.images || formData.images.length === 0) {
          toast.error('Please add at least 1 photo for your listing.');
          return false;
        }
        return true;
      case 6:
        if (!formData.title || formData.title.trim().length < 5) {
          toast.error('Please enter a descriptive title of at least 5 characters.');
          return false;
        }
        return true;
      case 7:
        if (!formData.description || formData.description.trim().length < 10) {
          toast.error('Please write a brief description of at least 10 characters.');
          return false;
        }
        return true;
      case 8:
        if (!formData.price_per_night || Number(formData.price_per_night) < 500) {
          toast.error('Please enter a base nightly rate of at least ₹500.');
          return false;
        }
        return true;
      case 9:
        return true;
      case 10:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < TOTAL_STEPS) {
        setCurrentStep((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        handlePublish();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePublish = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in or sign up to publish your listing.');
      openLogin();
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await propertyService.createProperty(formData);
      await refreshUser();
      toast.success('🎉 Congratulations! Your listing is now published on Airbnb!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Failed to publish listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPercent = (currentStep / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-airbnb-border px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-1 text-primary">
          <FaAirbnb size={34} />
          <span className="font-bold text-lg hidden sm:inline">airbnb</span>
        </Link>

        <div className="text-xs font-semibold text-airbnb-light">
          Step {currentStep} of {TOTAL_STEPS}
        </div>

        <Link
          to="/"
          className="text-xs font-semibold px-4 py-2 rounded-full border border-airbnb-border hover:bg-airbnb-hover transition-colors text-airbnb-dark"
        >
          Exit
        </Link>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-gray-100">
        <div
          className="h-full bg-airbnb-dark transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step Body */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        {currentStep === 1 && <StepPropertyType formData={formData} updateFormData={updateFormData} />}
        {currentStep === 2 && <StepLocation formData={formData} updateFormData={updateFormData} />}
        {currentStep === 3 && <StepBasics formData={formData} updateFormData={updateFormData} />}
        {currentStep === 4 && <StepAmenities formData={formData} updateFormData={updateFormData} />}
        {currentStep === 5 && <StepPhotos formData={formData} updateFormData={updateFormData} />}
        {currentStep === 6 && <StepTitle formData={formData} updateFormData={updateFormData} />}
        {currentStep === 7 && <StepDescription formData={formData} updateFormData={updateFormData} />}
        {currentStep === 8 && <StepPricing formData={formData} updateFormData={updateFormData} />}
        {currentStep === 9 && <StepRules formData={formData} updateFormData={updateFormData} />}
        {currentStep === 10 && <StepReview formData={formData} />}
      </main>

      {/* Sticky Bottom Navigation Bar */}
      <footer className="sticky bottom-0 z-30 bg-white border-t border-airbnb-border px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1}
            className={`text-sm font-semibold underline px-3 py-2 rounded-lg transition-colors ${
              currentStep === 1 ? 'opacity-0 pointer-events-none' : 'text-airbnb-dark hover:bg-airbnb-hover'
            }`}
          >
            Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isSubmitting}
            className="py-3 px-8 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white text-sm font-semibold rounded-xl shadow-airbnb hover:shadow-airbnb-hover transition-all disabled:opacity-50"
          >
            {isSubmitting
              ? 'Publishing...'
              : currentStep === TOTAL_STEPS
              ? 'Publish listing'
              : 'Next'}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default BecomeHost;
