import { Star } from "lucide-react";

type Props = {
  rating: number;
  onChange?: (rating: number) => void;
  readonly?: boolean;
};

export default function StarRating({
  rating,
  onChange,
  readonly = false,
}: Props) {
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map((star)=>(
        <Star
          key={star}
          size={26}
          className={`cursor-pointer transition ${
            star<=rating
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-300"
          }`}
          onClick={()=>{
            if(!readonly && onChange){
              onChange(star);
            }
          }}
        />
      ))}
    </div>
  );
}