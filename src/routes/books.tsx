import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { BookCard } from "@/components/books/BookCard";
import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  useAuthors,
  useBooks,
  useCatalogueEnabled,
  useCategories,
} from "@/hooks/use-catalogue";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      {
        title: "Browse Books | The Book Barn, Bangalore",
      },
      {
        name: "description",
        content:
          "Browse academic, story, competitive, activity and STEAM books available at The Book Barn, Kannur, Bangalore.",
      },
      {
        property: "og:title",
        content: "Browse Books | The Book Barn",
      },
      {
        property: "og:description",
        content: "Search and browse the full Book Barn catalogue.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),
  component: BooksPage,
});

function BooksPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [author, setAuthor] = useState("");
  const [sort, setSort] = useState("latest");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [bestSeller, setBestSeller] = useState(false);
  const [newArrival, setNewArrival] = useState(false);

  const [showFilters, setShowFilters] = useState(false);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setAuthor("");
    setSort("latest");
    setMinPrice("");
    setMaxPrice("");
    setBestSeller(false);
    setNewArrival(false);
  }

  const {
    enabled,
    isLoading: checking,
  } = useCatalogueEnabled();

  const {
    data: books,
    isLoading,
  } = useBooks({
    search: search || undefined,
    categorySlug: category || undefined,
    author: author || undefined,
    bestseller: bestSeller,
    newArrival: newArrival,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sort: sort as any,
  });

  const { data: categories } = useCategories();
  const { data: authors } = useAuthors();

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Catalogue"
        title="Browse our books"
        description="Academic, story, competitive, activity and STEAM titles — searchable by name, author, publisher or ISBN."
      />

      <div className="mx-auto mt-6 flex max-w-7xl justify-end px-4">
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {checking ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="h-96 rounded-3xl"
                />
              ))}
            </div>
          ) : !enabled ? (
            <EmptyState
              icon={BookOpen}
              title="Our online catalogue is coming soon"
              description="Books aren't listed online yet — but the store is fully stocked. Call us and we'll check availability."
              action={
                <Button asChild>
                  <Link to="/contact">
                    Contact the Store
                  </Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-8 lg:grid-cols-[280px_1fr]">

                {/* ================= FILTER SIDEBAR ================= */}

<aside
  className={`rounded-2xl border bg-card p-5 shadow-sm transition-all ${
    showFilters ? "block" : "hidden"
  } lg:block`}
>
  <div className="mb-6 flex items-center justify-between">
    <h2 className="text-lg font-bold">Filters</h2>

    <Button
      variant="ghost"
      size="icon"
      className="lg:hidden"
      onClick={() => setShowFilters(false)}
    >
      <X className="h-4 w-4" />
    </Button>
  </div>

  {/* Search */}

  <div className="mb-6">
    <label className="mb-2 block text-sm font-semibold">
      Search
    </label>

    <Input
      placeholder="Search books..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </div>

  {/* Category */}

  <div className="mb-6">
    <label className="mb-2 block text-sm font-semibold">
      Category
    </label>

    <Select
      value={category || "all"}
      onValueChange={(value) =>
        setCategory(value === "all" ? "" : value)
      }
    >
      <SelectTrigger>
        <SelectValue placeholder="All Categories" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="all">
          All Categories
        </SelectItem>

        {categories?.map((cat) => (
          <SelectItem
            key={cat.id}
            value={cat.slug}
          >
            {cat.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

  {/* Author */}

  <div className="mb-6">
    <label className="mb-2 block text-sm font-semibold">
      Author
    </label>

    <Select
      value={author || "all"}
      onValueChange={(value) =>
        setAuthor(value === "all" ? "" : value)
      }
    >
      <SelectTrigger>
        <SelectValue placeholder="All Authors" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="all">
          All Authors
        </SelectItem>

        {authors?.map((a) => (
          <SelectItem
            key={a.id}
            value={a.name}
          >
            {a.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

  {/* Price */}

  <div className="mb-6">
    <label className="mb-2 block text-sm font-semibold">
      Price Range
    </label>

    <div className="grid grid-cols-2 gap-2">
      <Input
        type="number"
        placeholder="Min"
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
      />

      <Input
        type="number"
        placeholder="Max"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
      />
    </div>
  </div>

  {/* Sort */}

  <div className="mb-6">
    <label className="mb-2 block text-sm font-semibold">
      Sort By
    </label>

    <Select
      value={sort}
      onValueChange={setSort}
    >
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="latest">
          Newest
        </SelectItem>

        <SelectItem value="az">
          A → Z
        </SelectItem>

        <SelectItem value="za">
          Z → A
        </SelectItem>

        <SelectItem value="price_low">
          Price Low → High
        </SelectItem>

        <SelectItem value="price_high">
          Price High → Low
        </SelectItem>
      </SelectContent>
    </Select>
  </div>

  {/* Options */}

  <div className="space-y-3">

    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={bestSeller}
        onChange={() =>
          setBestSeller(!bestSeller)
        }
      />
      Best Sellers
    </label>

    <label className="flex cursor-pointer items-center gap-3">
      <input
        type="checkbox"
        checked={newArrival}
        onChange={() =>
          setNewArrival(!newArrival)
        }
      />
      New Arrivals
    </label>

  </div>

  <Button
    variant="outline"
    className="mt-8 w-full"
    onClick={clearFilters}
  >
    Clear Filters
  </Button>

</aside>

{/* ================= BOOK GRID START ================= */}

<div className="flex flex-col">


{/* ================= SEARCH BAR ================= */}

<div className="mx-auto mb-10 w-full max-w-xl">
  <label htmlFor="book-search" className="sr-only">
    Search books
  </label>

  <div className="relative">
    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

    <Input
      id="book-search"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search by title, author, ISBN..."
      className="h-12 rounded-full pl-11"
    />
  </div>
</div>

{/* ================= CATEGORY CHIPS ================= */}

{categories && categories.length > 0 && (
  <div className="mb-8 flex flex-wrap gap-2">
    <Button
      variant={category === "" ? "default" : "outline"}
      size="sm"
      onClick={() => setCategory("")}
    >
      All
    </Button>

    {categories.map((cat) => (
      <Button
        key={cat.id}
        variant={category === cat.slug ? "default" : "outline"}
        size="sm"
        onClick={() => setCategory(cat.slug)}
      >
        {cat.name}
      </Button>
    ))}
  </div>
)}

{/* ================= BOOKS ================= */}

{isLoading ? (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <Skeleton
        key={i}
        className="h-[390px] rounded-3xl"
      />
    ))}
  </div>
) : books && books.length > 0 ? (
  <>
  {/* Mobile Swipe */}
  <div className="lg:hidden -mx-4 px-4">
    <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-hide">
      {books.map((book) => (
        <div
          key={book.id}
          className="min-w-[180px] max-w-[180px] snap-start flex-shrink-0"
        >
          <BookCard book={book} />
        </div>
      ))}
    </div>
  </div>

  {/* Desktop Grid */}
  <div className="hidden lg:block">
    <Stagger className="grid grid-cols-5 gap-5 xl:grid-cols-5">
      {books.map((book) => (
        <StaggerItem
          key={book.id}
          className="h-full"
        >
          <BookCard book={book} />
        </StaggerItem>
      ))}
    </Stagger>
  </div>
</>
) : (
  <EmptyState
    title="No books found"
    description="Try changing your search or filters."
  />
)}

</div>
{/* END BOOK GRID */}

</div>
{/* END grid */}

</>
)}

</div>
</section>

</SiteLayout>
);
}