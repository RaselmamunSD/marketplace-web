import {
  Briefcase,
  Car,
  Globe,
  Home,
  Laptop,
  Shirt,
  Smartphone,
  Sofa,
  Tag,
  Wrench,
} from "lucide-react";

export function CategoryIcon({ name, className = "h-5 w-5" }: { name?: string | null; className?: string }) {
  switch (name) {
    case "smartphone":
      return <Smartphone className={className} />;
    case "laptop":
      return <Laptop className={className} />;
    case "car":
      return <Car className={className} />;
    case "home":
      return <Home className={className} />;
    case "sofa":
      return <Sofa className={className} />;
    case "shirt":
      return <Shirt className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "globe":
      return <Globe className={className} />;
    default:
      return <Tag className={className} />;
  }
}
