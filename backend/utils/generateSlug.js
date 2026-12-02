const generateSlug = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-")        // Replace spaces with hyphens
    .replace(/-+/g, "-");        // Remove repeated hyphens
};

module.exports = {generateSlug};