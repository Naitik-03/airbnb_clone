import {
  MdOutlineHouse,
  MdOutlineApartment,
  MdOutlineVilla,
  MdOutlineCabin,
  MdOutlineCottage,
} from 'react-icons/md';
import { GiBarn, GiCastle, GiTreehouse, GiBoatFishing } from 'react-icons/gi';
import { BsDoorOpen, BsHouses, BsPeople } from 'react-icons/bs';

const propertyTypes = [
  { id: 'house', label: 'House', icon: <MdOutlineHouse size={32} /> },
  { id: 'flat', label: 'Flat / Apartment', icon: <MdOutlineApartment size={32} /> },
  { id: 'villa', label: 'Villa', icon: <MdOutlineVilla size={32} /> },
  { id: 'cabin', label: 'Cabin', icon: <MdOutlineCabin size={32} /> },
  { id: 'cottage', label: 'Cottage', icon: <MdOutlineCottage size={32} /> },
  { id: 'farmhouse', label: 'Farmhouse', icon: <GiBarn size={32} /> },
  { id: 'treehouse', label: 'Treehouse', icon: <GiTreehouse size={32} /> },
  { id: 'castle', label: 'Castle / Heritage', icon: <GiCastle size={32} /> },
  { id: 'boat', label: 'Houseboat', icon: <GiBoatFishing size={32} /> },
];

const placeTypes = [
  {
    id: 'entire_place',
    title: 'An entire place',
    description: 'Guests have the whole place to themselves. Includes a bedroom, bathroom, and kitchen.',
    icon: <BsHouses size={28} />,
  },
  {
    id: 'private_room',
    title: 'A private room',
    description: 'Guests have their own private room for sleeping. Other areas might be shared.',
    icon: <BsDoorOpen size={28} />,
  },
  {
    id: 'shared_room',
    title: 'A shared room',
    description: 'Guests sleep in a bedroom or common area that may be shared with others.',
    icon: <BsPeople size={28} />,
  },
];

const StepPropertyType = ({ formData, updateFormData }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Which of these best describes your place?
        </h2>
        <p className="text-sm text-airbnb-light">
          Choose a property type that matches your stay.
        </p>
      </div>

      {/* Property Type Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {propertyTypes.map((type) => {
          const isSelected = formData.property_type === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => updateFormData({ property_type: type.id })}
              className={`p-5 rounded-2xl border-2 flex flex-col items-start justify-between gap-3 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-airbnb-dark bg-airbnb-surface shadow-xs'
                  : 'border-airbnb-border hover:border-airbnb-dark bg-white'
              }`}
            >
              <div className={`${isSelected ? 'text-primary' : 'text-airbnb-dark'}`}>
                {type.icon}
              </div>
              <span className="font-semibold text-sm text-airbnb-dark">{type.label}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-6 border-t border-airbnb-border">
        <h3 className="text-xl font-bold text-airbnb-dark mb-2">
          What type of place will guests have?
        </h3>
        <p className="text-sm text-airbnb-light mb-4">
          Decide how much privacy guests will enjoy.
        </p>

        <div className="space-y-3">
          {placeTypes.map((place) => {
            const isSelected = formData.place_type === place.id;
            return (
              <div
                key={place.id}
                onClick={() => updateFormData({ place_type: place.id })}
                className={`p-5 rounded-2xl border-2 flex items-center justify-between gap-4 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-airbnb-dark bg-airbnb-surface shadow-xs'
                    : 'border-airbnb-border hover:border-airbnb-dark bg-white'
                }`}
              >
                <div>
                  <h4 className="font-semibold text-sm text-airbnb-dark">{place.title}</h4>
                  <p className="text-xs text-airbnb-light mt-0.5">{place.description}</p>
                </div>
                <div className={`${isSelected ? 'text-primary' : 'text-airbnb-light'}`}>
                  {place.icon}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StepPropertyType;
