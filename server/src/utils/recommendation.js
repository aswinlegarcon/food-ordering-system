const moodCategoryMap = {
  Happy: ["Desserts", "Snacks"],
  Sad: ["Comfort Food", "Meals"],
  Gym: ["High Protein", "Keto"]
};

const timeCategoryMap = {
  Morning: ["Breakfast", "Drinks"],
  Afternoon: ["Meals", "Snacks"],
  Night: ["Light Food", "Soups"]
};

const buildRecommendationFilters = ({ mood, diet, time }) => {
  const categories = new Set();

  if (mood && moodCategoryMap[mood]) {
    moodCategoryMap[mood].forEach((item) => categories.add(item));
  }

  if (time && timeCategoryMap[time]) {
    timeCategoryMap[time].forEach((item) => categories.add(item));
  }

  return {
    categories: Array.from(categories),
    diet: diet || null
  };
};

module.exports = {
  moodCategoryMap,
  timeCategoryMap,
  buildRecommendationFilters
};
