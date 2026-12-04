"use client";

import { useState } from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { DEPARTMENTS, SEARCH_SORTS } from "@/lib/constants";
import type { Category, Location } from "@/types";

interface Props {
  basePath: string;
  fixedType?: "lost" | "found";
  categories: Category[];
  locations: Location[];
  values: Record<string, string>;
  activeCount: number;
}

function FilterForm({ basePath, fixedType, categories, locations, values, idp }: Props & { idp: string }) {
  const n = (s: string) => `${idp}${s}`;
  return (
    <form action={basePath} method="get" className="space-y-4">
      <Field label="Search" name={n("q")}>
        <Input name="q" id={n("q")} defaultValue={values.q ?? ""} placeholder="e.g. black wallet" maxLength={80} />
      </Field>
      {fixedType ? (
        <Field label="Availability" name={n("status")}>
          <Select name="status" id={n("status")} defaultValue={values.status ?? ""}>
            <option value="">Available &amp; recovered</option>
            <option value="available">Available only</option>
            <option value="recovered">Recovered only</option>
          </Select>
        </Field>
      ) : (
        <Field label="Status" name={n("show")}>
          <Select name="show" id={n("show")} defaultValue={values.show ?? ""}>
            <option value="">All</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
            <option value="recovered">Recovered</option>
          </Select>
        </Field>
      )}
      <Field label="Category" name={n("category")}>
        <Select name="category" id={n("category")} defaultValue={values.category ?? ""}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label="Location" name={n("location")}>
        <Select name="location" id={n("location")} defaultValue={values.location ?? ""}>
          <option value="">Anywhere on campus</option>
          {locations.map((l) => <option key={l.id} value={l.slug}>{l.name}</option>)}
        </Select>
      </Field>
      <Field label="Date" name={n("since")}>
        <Select name="since" id={n("since")} defaultValue={values.since ?? ""}>
          <option value="">Any time</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 3 months</option>
        </Select>
      </Field>
      <Field label="Department" name={n("department")}>
        <Input name="department" id={n("department")} list={n("dept-list")} defaultValue={values.department ?? ""} placeholder="Any department" maxLength={80} />
        <datalist id={n("dept-list")}>{DEPARTMENTS.map((d) => <option key={d} value={d} />)}</datalist>
      </Field>
      <label className="flex items-center gap-2.5 text-sm font-medium text-navy-800">
        <input type="checkbox" name="hostel" value="1" defaultChecked={values.hostel === "1"} className="h-4 w-4 rounded border-navy-300 text-cyan-600 focus:ring-cyan-500" />
        Hostel areas only
      </label>
      <Field label="Sort by" name={n("sort")}>
        <Select name="sort" id={n("sort")} defaultValue={values.sort ?? "newest"}>
          {SEARCH_SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
      </Field>
      <div className="flex gap-2 pt-1">
        <Button type="submit" variant="primary" className="flex-1">Apply</Button>
        <Link href={basePath} className={buttonStyles({ variant: "outline" })}>Clear</Link>
      </div>
    </form>
  );
}

/** Sidebar on desktop, slide-over drawer on mobile. Plain GET form, so URLs are shareable. */
export function FilterPanel(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters{props.activeCount ? ` (${props.activeCount})` : ""}
        </Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Filters" side="left">
          <FilterForm {...props} idp="m-" />
        </Modal>
      </div>
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-24 rounded-3xl border border-navy-100 bg-white p-5 shadow-card">
          <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-navy-900"><SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters</h2>
          <FilterForm {...props} idp="d-" />
        </div>
      </aside>
    </>
  );
}
