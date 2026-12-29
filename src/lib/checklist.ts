import { RULES } from "@/config/rules";
import type { Inputs } from "./calc";
import { money } from "./format";

export type CheckItem = { id: string; title: string; detail: string };

export function checklist(x: Inputs): CheckItem[] {
  const condo = x.type === "condo";
  const fee = RULES.licenceFees[x.licence][x.application];
  const items: (CheckItem | false)[] = [
    {
      id: "licence",
      title: "City licence before you list",
      detail: `${x.licence === "primary" ? "Primary" : "Non-primary"} residence, ${money(fee)}. Homes designated as affordable housing can’t be licensed.`,
    },
    {
      id: "fire",
      title: "Fire inspection and fire safety plan",
      detail: "The plan shows exits, smoke and CO alarms, and extinguishers.",
    },
    {
      id: "egress",
      title: "Egress window in every room you rent",
      detail: condo
        ? "Multi-storey condo buildings are exempt and follow Alberta fire code."
        : "A room without one can’t be rented.",
    },
    {
      id: "insurance",
      title: `$${RULES.liabilityInsurance / 1_000_000} million liability insurance`,
      detail: "From an Alberta-registered insurer, covering short-term rental, in the licence holder’s name.",
    },
    condo && {
      id: "bylaws",
      title: "Condo bylaws allow it",
      detail: "The City no longer asks for board approval, but the bylaws still apply.",
    },
    {
      id: "guests",
      title: `No more than ${Math.floor(x.beds) * RULES.guestsPerBedroom} guests`,
      detail: "Two per bedroom.",
    },
    { id: "bookings", title: "One booking at a time", detail: "No separate reservations for separate rooms." },
    { id: "ads", title: "Licence number in every ad", detail: "On every platform you list on." },
    {
      id: "contact",
      title: "24-hour emergency contact posted",
      detail: "Name, phone and email, where guests can see it.",
    },
    { id: "records", title: "Guest records kept", detail: "Full name, email and length of stay for every booking." },
  ];
  return items.filter((i): i is CheckItem => i !== false);
}
