import { Plus } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/content";

export function Services() {
  const { title, items } = site.services;
  return (
    <section id="services" data-section="services" className="wrap flex min-h-dvh items-center py-24 md:py-40">
      <div className="w-full md:w-[56%]">
        <h2 className="title reveal">{title}</h2>
        <div className="mt-10 border-t border-line">
          {items.map((service, index) => (
            <details key={service.name} name="services" open={index === 0} className="accordion group border-b border-line">
              <summary className="flex list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <h3 className="text-xl font-semibold tracking-tight md:text-[1.75rem] md:leading-tight">{service.name}</h3>
                <Plus size={22} className="shrink-0 text-muted transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <div className="pb-7">
                <p className="lead">{service.text}</p>
                <ul className="mt-5 grid max-w-xl gap-x-8 gap-y-2 sm:grid-cols-2">
                  {service.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
