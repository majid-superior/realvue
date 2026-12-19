import type { Feature, NavLink, Step } from "../types";

export const navLinks: NavLink[] = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
];

export const features: Feature[] = [
  {
    title: "3D Menu Models",
    description:
      "Upload a 3D model for every dish so customers can inspect it from every angle before ordering.",
  },
  {
    title: "Instant QR Access",
    description:
      "Each restaurant gets a unique QR code. Customers scan, browse, and tap any item to view it in AR.",
  },
  {
    title: "Augmented Reality",
    description:
      "Dishes appear on the customer’s table in real scale — no app install required, straight from the browser.",
  },
];

export const steps: Step[] = [
  {
    number: "01",
    title: "Register",
    description: "Create your restaurant account in minutes.",
  },
  {
    number: "02",
    title: "Add Menu & Models",
    description: "Upload dishes with their 3D models.",
  },
  {
    number: "03",
    title: "Share the QR",
    description: "Print it on tables, menus, or windows.",
  },
  {
    number: "04",
    title: "Customers Scan & See",
    description: "Tap a dish to launch it in AR.",
  },
];
