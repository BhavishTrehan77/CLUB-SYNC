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

const GetMyClub=async(userId)=>{
  const clubs=await Club.find({createdBy:userId}).sort({createdAt: -1 })
  return clubs
}


const getApprovedClubById = async (clubId) => {
    const club = await Club.findOne({
        _id: clubId,
        status: "approved"
    }).populate("createdBy", "name email");

    return club;
};

const getPendingClubs = async () => {
    const clubs = await Club.find({
        status: "pending"
    })
        .populate("createdBy", "name email")
        .sort({ createdAt: 1 });

    return clubs;
};





const GetAllClubs=async()=>{
  const clubs=await Club.find({
    status:"approved"
  }).sort({createdAt:-1})
  return clubs
}


module.exports = {createClub,GetMyClub,GetAllClubs,getApprovedClubById,getPendingClubs};
