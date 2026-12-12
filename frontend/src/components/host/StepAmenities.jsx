import { useState, useEffect } from 'react';
import { propertyService } from '../../services/property.service';
import {
  FiWifi,
  FiTv,
  FiWind,
  FiShield,
  FiCheck,
} from 'react-icons/fi';
import {
  MdOutlineKitchen,
  MdOutlineLocalLaundryService,
  MdOutlinePool,
  MdOutlineHotTub,
  MdOutlineDirectionsCar,
  MdOutlineEvStation,
  MdOutlineFitnessCenter,
} from 'react-icons/md';

const iconMap = {
  Wifi: <FiWifi size={24} />,
  Laptop: <FiWifi size={24} />,
  Utensils: <MdOutlineKitchen size={24} />,
  Shirt: <MdOutlineLocalLaundryService size={24} />,
  Wind: <FiWind size={24} />,
  Tv: <FiTv size={24} />,
  Waves: <MdOutlinePool size={24} />,
  Bath: <MdOutlineHotTub size={24} />,
  Car: <MdOutlineDirectionsCar size={24} />,
  BatteryCharging: <MdOutlineEvStation size={24} />,
  Dumbbell: <MdOutlineFitnessCenter size={24} />,
  AlertTriangle: <FiShield size={24} />,
  ShieldAlert: <FiShield size={24} />,
  Cross: <FiShield size={24} />,
  ShieldCheck: <FiShield size={24} />,
};

const StepAmenities = ({ formData, updateFormData }) => {
  const [amenityList, setAmenityList] = useState([]);
  const selectedAmenities = formData.amenity_ids || [];

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const list = await propertyService.getAmenities();
        setAmenityList(list);
      } catch (err) {
        // ignore
      }
    };
    fetchAmenities();
  }, []);

  const toggleAmenity = (id) => {
    if (selectedAmenities.includes(id)) {
      updateFormData({
        amenity_ids: selectedAmenities.filter((item) => item !== id),
      });
    } else {
      updateFormData({
        amenity_ids: [...selectedAmenities, id],
      });
    }
  };

  const essentials = amenityList.filter((a) => a.category_group === 'essentials');
  const features = amenityList.filter((a) => a.category_group === 'features');
  const safety = amenityList.filter((a) => a.category_group === 'safety');

  const renderGroup = (title, items) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-3">
        <h3 className="font-semibold text-base text-airbnb-dark">{title}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((amenity) => {
            const isSelected = selectedAmenities.includes(amenity.id);
            return (
              <button
                key={amenity.id}
                type="button"
                onClick={() => toggleAmenity(amenity.id)}
                className={`p-4 rounded-xl border-2 flex flex-col items-start gap-2 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-airbnb-dark bg-airbnb-surface text-airbnb-dark shadow-xs'
                    : 'border-airbnb-border text-airbnb-dark hover:border-airbnb-dark bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`${isSelected ? 'text-primary' : 'text-airbnb-light'}`}>
                    {iconMap[amenity.icon_name] || <FiWifi size={24} />}
                  </span>
                  {isSelected && <FiCheck className="text-primary" size={16} />}
                </div>
                <span className="font-medium text-xs sm:text-sm">{amenity.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Tell guests what your place has to offer
        </h2>
        <p className="text-sm text-airbnb-light">
          You can add more amenities after you publish your listing.
        </p>
      </div>

      <div className="space-y-6">
        {renderGroup('What favorite features do you have?', features)}
        {renderGroup('Do you have any standout essentials?', essentials)}
        {renderGroup('Safety items', safety)}
      </div>
    </div>
  );
};

export default StepAmenities;
