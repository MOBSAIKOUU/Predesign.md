/** Shows authored secondary text when present, otherwise uses a static skeleton without adding placeholder copy to saved content. */
import Skeleton from './Skeleton';

export default function PreviewText({ text, width = '100%' }) {
  return text ? text : <Skeleton width={width} />;
}
