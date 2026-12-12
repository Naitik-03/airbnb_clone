const StepTitle = ({ formData, updateFormData }) => {
  const title = formData.title || '';
  const maxChars = 60;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-airbnb-dark mb-2">
          Now, let's give your place a title
        </h2>
        <p className="text-sm text-airbnb-light">
          Short titles work best. Have fun with it—you can always change it later.
        </p>
      </div>

      <div className="space-y-2">
        <textarea
          rows={3}
          maxLength={maxChars}
          required
          placeholder="e.g. Peaceful 3BHK Mountain Villa with Heated Pool"
          value={title}
          onChange={(e) => updateFormData({ title: e.target.value })}
          className="w-full p-4 rounded-2xl border-2 border-airbnb-border focus:border-airbnb-dark text-lg font-semibold text-airbnb-dark focus:outline-none resize-none transition-colors"
        />
        <div className="flex justify-between text-xs text-airbnb-light px-1">
          <span>{title.length} / {maxChars} characters</span>
          {title.length >= maxChars && <span className="text-red-500 font-medium">Maximum reached</span>}
        </div>
      </div>

      <div className="bg-airbnb-surface rounded-2xl p-5 border border-airbnb-border text-xs text-airbnb-light space-y-1.5">
        <h4 className="font-semibold text-airbnb-dark text-sm">💡 Tips for a great title:</h4>
        <p>• Highlight what makes your place special (e.g. pool, sea view, heritage)</p>
        <p>• Mention your location or neighborhood</p>
        <p>• Keep it concise and catchy</p>
      </div>
    </div>
  );
};

export default StepTitle;
