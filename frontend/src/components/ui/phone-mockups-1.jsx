import PhoneCarousel from './phone-mockups-1-utils/phone-carousel'

const images = [
  {
    src: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_480/v1795944342/kinflow-long-ss_mnxj8m.jpg',
    alt: 'PropVia real-estate app',
  },
  {
    src: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_480/v1786538519/Screenshot_20260812_180225_Docket_14.jpg_nxm7zh.jpg',
    alt: 'Docket14 app',
  },
  {
    src: 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto,w_480/v1792863186/homepage_dlafct.png',
    alt: 'KIN Property Management app',
  },
]

export default function PhoneMockupBasic() {
  return <PhoneCarousel images={images} />
}
