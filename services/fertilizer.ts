export const getFertilizerRecommendation = (data: any) => {
  const recommendations: any[] = [];

  if (data.nitrogen < 50) {
    recommendations.push("Use Urea fertilizer (Nitrogen deficiency)");
  }

  if (data.phosphorus < 40) {
    recommendations.push("Apply DAP fertilizer (Phosphorus deficiency)");
  }

  if (data.potassium < 40) {
    recommendations.push("Add Potash fertilizer (Potassium deficiency)");
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Soil nutrients are balanced. Maintain regular fertilization.",
    );
  }

  return recommendations;
};
