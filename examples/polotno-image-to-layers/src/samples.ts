import flyer from './samples/flyer.webp';
import post from './samples/post.webp';
import ad from './samples/ad.webp';
import flyerResult from './samples/flyer.json?url';
import postResult from './samples/post.json?url';
import adResult from './samples/ad.json?url';

export interface Sample {
  name: string;
  image: string;
  width: number;
  height: number;
  // The design a real run returned for this image. The demo opens it when it
  // can't start another run.
  result: string;
}

export const SAMPLES: Sample[] = [
  { name: 'Flyer', image: flyer, width: 1200, height: 1600, result: flyerResult },
  { name: 'Product ad', image: ad, width: 1200, height: 1600, result: adResult },
  { name: 'Social post', image: post, width: 1200, height: 1200, result: postResult },
];
