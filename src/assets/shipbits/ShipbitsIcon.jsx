import book from './book.svg';
import image from './image.svg';
import lock from './lock.svg';
import pen from './pen.svg';
import settings from './settings.svg';

const icons = { book, image, lock, pen, settings };

export default function ShipbitsIcon({ name, size = 18 }) {
  return (
    <img
      className="shipbits-icon"
      src={icons[name]}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  );
}
