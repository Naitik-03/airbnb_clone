const StepDescription = ({ formData, updateFormData }) => {
  const description = formData.description || '';

  const suggestions = [
    'Peaceful and centrally-located.',
    'Spacious rooms with scenic mountain views.',
    'Private pool and sun deck for relaxation.',
    'Fully equipped kitchen and high-speed Wi-Fi.',
  ];

  const appendSuggestion = (text) => {
    const updated = description ? `${description} ${text}` : text;
    updateFormData({ description: updated });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Create your description
        </h2>
        <p className="text-sm text-airbnb-light">
          Share what makes your place special, the neighborhood vibe, and anything guests should know.
        </p>
      </div>

      <div className="space-y-3">
        <textarea
          rows={6}
          required
          placeholder="Tell guests about the unique features, the surroundings, and what they can expect during their stay..."
          value={description}
          onChange={(e) => updateFormData({ description: e.target.value })}
          className="w-full p-4 rounded-2xl border-2 border-airbnb-border focus:border-airbnb-dark text-sm text-airbnb-dark focus:outline-none transition-colors"
        />

        <div>
          <span className="text-xs text-airbnb-light block mb-2">Tap to add to description:</span>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => appendSuggestion(s)}
                className="text-xs py-1.5 px-3 rounded-full border border-airbnb-border hover:border-airbnb-dark bg-white text-airbnb-dark transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepDescription;
