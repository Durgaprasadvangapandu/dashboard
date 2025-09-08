import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function CustomerFilters({
  setFilters,
}: {
  setFilters: (filters: any) => void;
}) {
  const [name, setName] = useState("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  const applyFilters = (e: React.MouseEvent) => {
    e.preventDefault();
    setFilters(name);
  };

  const resetFilters = (e: React.MouseEvent) => {
    e.preventDefault();
    setName("");
    setFilters("");
  };

  return (
    <Card className="mb-5">
      <form className="flex flex-col md:flex-row gap-4 lg:gap-6">
        <Input
          type="search"
          value={name}
          onChange={handleNameChange}
          placeholder="Search by name"
          className="h-12 md:basis-1/2"
        />

        <div className="flex flex-wrap sm:flex-nowrap gap-4 md:basis-1/2">
          <Button size="lg" onClick={applyFilters} className="flex-grow">
            Filter
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={resetFilters}
            className="flex-grow"
          >
            Reset
          </Button>
        </div>
      </form>
    </Card>
  );
}
