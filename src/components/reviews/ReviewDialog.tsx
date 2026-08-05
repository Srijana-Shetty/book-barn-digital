import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import StarRating from "./StarRating";
import { toast } from "sonner";

type Props = {
  bookId: string;
  orderId?: string;
  userId: string;
};

export default function ReviewDialog({
  bookId,
  orderId,
  userId,
}: Props) {

  const [rating,setRating]=useState(5);

  const [review,setReview]=useState("");

  const [photo,setPhoto]=useState<File|null>(null);

  const [loading,setLoading]=useState(false);

  async function submit(){

    try{

      setLoading(true);

      let photoUrl:string|null=null;

      if(photo){

        const fileName=`${Date.now()}-${photo.name}`;

        const {error:uploadError}=await supabase.storage

          .from("review-images")

          .upload(fileName,photo);

        if(uploadError) throw uploadError;

        const {data}=supabase.storage

          .from("review-images")

          .getPublicUrl(fileName);

        photoUrl=data.publicUrl;

      }

      const {error}=await supabase

      .from("reviews")

      .insert({

        book_id:bookId,

        order_id:orderId,

        user_id:userId,

        rating,

        review,

        photo_url:photoUrl,

      });

      if(error) throw error;

      toast.success("Review submitted!");

      setReview("");

      setRating(5);

      setPhoto(null);

    }

    catch(e:any){

      toast.error(e.message);

    }

    finally{

      setLoading(false);

    }

  }

  return(

<div className="space-y-5">

<h3 className="text-xl font-bold">

Write a Review

</h3>

<StarRating

rating={rating}

onChange={setRating}

/>

<textarea

className="w-full rounded-xl border p-4"

rows={5}

placeholder="Share your experience..."

value={review}

onChange={(e)=>setReview(e.target.value)}

/>

<input

type="file"

accept="image/*"

onChange={(e)=>{

if(e.target.files?.length){

setPhoto(e.target.files[0]);

}

}}

/>

<Button

onClick={submit}

disabled={loading}

>

Submit Review

</Button>

</div>

  );

}