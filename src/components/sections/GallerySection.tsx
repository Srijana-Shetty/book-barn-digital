import aboutStore from "@/assets/about-store.jpg";
import heroBookstore from "@/assets/hero-bookstore.jpg";
import libraryImg from "@/assets/library-setup.jpg";
import officeImg from "@/assets/office-supplies.jpg";
import printingImg from "@/assets/printing.jpg";
import schoolImg from "@/assets/school-supplies.jpg";
import studentsImg from "@/assets/students-reading.jpg";
import storeFront from "@/assets/store-front.png.asset.json";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { useGallery } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";

const fallbackImages = [
  { id: "store", image_url: storeFront.url, title: "Inside The Book Barn" },
  { id: "hero", image_url: heroBookstore, title: "Shelves of curated titles" },
  { id: "students", image_url: studentsImg, title: "Young readers at work" },
  { id: "printing", image_url: printingImg, title: "Printing & Xerox counter" },
  { id: "library", image_url: libraryImg, title: "A library we set up" },
  { id: "school", image_url: schoolImg, title: "School supplies" },
  { id: "office", image_url: officeImg, title: "Office essentials" },
  { id: "aisle", image_url: aboutStore, title: "Reading aisle" },
];

export function GallerySection() {
  const { data } = useGallery();
  const images = data && data.length ? data : fallbackImages;

  return (
    <section className="section-padding bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Gallery"
          title="A look inside the store"
          description="Shelves, services and spaces we've built. Admins can replace every image from the dashboard."
        />

        <Stagger className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.slice(0, 8).map((img, i) => (
            <StaggerItem
              key={img.id}
              className={cn(i === 0 && "col-span-2 row-span-2", i === 5 && "md:col-span-2")}
            >
              <figure className="group h-full overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)] transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]">
                <img
                  src={img.image_url}
                  alt={img.title ?? "The Book Barn gallery image"}
                  loading="lazy"
                  className={cn(
                    "w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110",
                    i === 0 ? "h-full min-h-64" : "h-40 md:h-48",
                  )}
                />
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
