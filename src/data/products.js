import bundleImage from "../assetes/bundle.webp";
import giftSetImage from "../assetes/gift-set.webp";
import laptopImage from "../assetes/laptop.webp";
import ticTacToeImage from "../assetes/tic-tac-toe.webp";
import cubeImage from "../assetes/cube.webp";
import boxImage from "../assetes/box.webp";
import ballImage from "../assetes/ball.webp";
import setImage from "../assetes/set.webp";
import bundleThumbnail from "../assetes/bundle-thumb.webp";
import giftSetThumbnail from "../assetes/gift-set-thumb.webp";
import laptopThumbnail from "../assetes/laptop-thumb.webp";
import ticTacToeThumbnail from "../assetes/tic-tac-toe-thumb.webp";
import cubeThumbnail from "../assetes/cube-thumb.webp";
import boxThumbnail from "../assetes/box-thumb.webp";
import ballThumbnail from "../assetes/ball-thumb.webp";
import setThumbnail from "../assetes/set-thumb.webp";

export const productGallery = [
  {
    id: 8,
    name: "مجموعة الهدايا التعليمية",
    image: giftSetImage,
    thumbnail: giftSetThumbnail,
  },
  {
    id: 1,
    name: "مجموعة الألعاب التعليمية",
    image: bundleImage,
    thumbnail: bundleThumbnail,
  },
  {
    id: 2,
    name: "حاسوب تعليمي للأطفال",
    image: laptopImage,
    thumbnail: laptopThumbnail,
  },
  {
    id: 3,
    name: "لعبة إكس أو الخشبية",
    image: ticTacToeImage,
    thumbnail: ticTacToeThumbnail,
  },
  { id: 4, name: "مكعب تعليمي", image: cubeImage, thumbnail: cubeThumbnail },
  { id: 5, name: "العلبة الأصلية", image: boxImage, thumbnail: boxThumbnail },
  { id: 6, name: "كرة حسية", image: ballImage, thumbnail: ballThumbnail },
  { id: 7, name: "محتويات المجموعة", image: setImage, thumbnail: setThumbnail },
];

export const unitPrice = 3000;
export const originalUnitPrice = 3500;

export const products = [
  {
    id: 1,
    name: "مجموعة الألعاب التعليمية × 1",
    price: unitPrice,
    quantity: 1,
    image: productGallery[0].image,
    thumbnail: productGallery[0].thumbnail,
  },
  {
    id: 2,
    name: "مجموعة الألعاب التعليمية × 2",
    price: unitPrice * 2,
    quantity: 2,
    image: productGallery[0].image,
    thumbnail: productGallery[0].thumbnail,
  },
  {
    id: 3,
    name: "مجموعة الألعاب التعليمية × 3",
    price: unitPrice * 3,
    quantity: 3,
    image: productGallery[0].image,
    thumbnail: productGallery[0].thumbnail,
  },
];
