// Cloudinary can resize and convert on the fly: a 2-3 MB PNG screenshot becomes ~30 KB
export const sizedImage = (url = "", width = 900) =>
  url.includes("res.cloudinary.com") && url.includes("/image/upload/v")
    ? url.replace("/image/upload/v", `/image/upload/f_auto,q_auto,w_${width}/v`)
    : url;
