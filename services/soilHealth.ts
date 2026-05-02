export const calculateSoilHealth = (data: any) => {
  let score = 0;

  if (data.nitrogen > 50) score += 30;
  else score += 10;

  if (data.phosphorus > 40) score += 30;
  else score += 10;

  if (data.potassium > 40) score += 30;
  else score += 10;

  if (data.ph > 6 && data.ph < 7.5) score += 10;

  return score;
};

export const nutrientStatus = (value: number, good: number) => {
  if (value >= good) return "Good";
  if (value >= good / 2) return "Medium";

  return "Low";
};
