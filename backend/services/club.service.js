const Club = require("../models/club.model.js");
const {generateSlug} = require("../utils/generateSlug.js");

 const createClub = async (data, userId) => {
  const {
    name,
    description,
    category,
    logo,
    coverImage,
    socialLinks,
    whatsappLink
  } = data;

  const baseSlug = generateSlug(name);

  let slug = baseSlug;
  let counter = 1;

  while (await Club.exists({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  const club = await Club.create({
    name,
    slug,
    description,
    category,
    logo,
    coverImage,
    socialLinks,
    whatsappLink,
    createdBy: userId,
    status: "pending"
  });

  return club;
};


module.exports = {createClub};