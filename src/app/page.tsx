import Link from "next/link";

const EXPEDITIONS = [
  {
    id: 1,
    title: "Ubud Canopy Retreat",
    location: "Bali, Indonesia • 7 Days",
    desc: "Reconnect with your rhythm amidst the emerald rice terraces and sacred forests of Ubud.",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuD-SansSby6paoEFAam1H9CHpz1L3Tf8FgypVl109eVeYbaLWoFA5Ix27gCKCP58NbTmjBFP1iPtDjmzRrC5xz8UOl0hZq3-7MmzrL1raLRsnI8ReTy--AN0I35E5VQI9m9h9DmwC6NHs-N9SF6Rndb1vsuJN9SljZ0Tb-U0IRgOk88QYZxqywrxiPVWIl0APiZHPVkV8usqm5bJ5SI6tV0pJWK6nsioRZn7eYULUSPCa11lfttB1t5y-owcIACCzlWRRq1MvaW7iI",
    tag: "Sustainable Stay",
    tagColor: "bg-tertiary-container/90 text-tertiary-dim"
  },
  {
    id: 2,
    title: "Alpine Stillness Hike",
    location: "Interlaken, Switzerland • 5 Days",
    desc: "A silent hiking expedition through the majestic Swiss Alps, focusing on presence and peak views.",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuB5lBY3_Qz3sTSMVE3mp63YtOK7ilw2uodVWmFfXq6Zj7awZ80D_7QQRKjd2QsL7QOyb7jGcsKQKX-JrhJIJwlOlR3T-km0kHTWihIvW6N9uOJbV-gHLQDbkEdoo4OcbCDX2nvV-3s1Vtsv2vV1NVxm7e3vTIhwcjwbupC2U8bGuIsbNtlRxA2GbsUzqA5z17vrWTIpjzYwJRNb0pjalmTpIO4egQNo25PADZwKNZYUCZQt-JAgeFKcYCFq5zVTNe3nusnY-RD3x6Q",
    tag: "Mindful Movement",
    tagColor: "bg-primary-container/90 text-primary-dim"
  },
  {
    id: 3,
    title: "Kyoto Temple Paths",
    location: "Kyoto, Japan • 8 Days",
    desc: "A journey through Zen gardens and private tea ceremonies in the heart of Japan's cultural capital.",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCMcYX0Zcez9uaXBiix2XH_S8q9R0KfwTTjpxbTdry-Xx5ADCc5ur9UVItjebJeikbFVaizqnhWZK-Kq6Th3JPksmQ9_Sx2C_unfMMc0gaMy8yAnSK2eJbtBfzsnyYsmuu067GUgFg5BBwITbBElj01y6axmhVI-8jrZztQlGuj_u5SVjNyD-X4ktFZIinZFU6TLWsr-TPze_mTITQNEdy2sSCFTRIHIAeSlFUov6I-ln630DpGU4q8THaWY815fQH6vF_N9vV1RdI",
    tag: "Cultural Depth",
    tagColor: "bg-secondary-container/90 text-secondary-dim"
  }
];

export const metadata = {
  title: "WanderMatch | The Digital Sanctuary",
  description: "Find your sanctuary in the journey.",
};

export default function LandingPage() {
  return (
    <div className="w-full">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); } 
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused !important;
        }
      `}} />
      
      {/* Hero Section: The Digital Sanctuary */}
      <section className="relative px-6 py-12 lg:py-24 max-w-7xl mx-auto overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="z-10 order-2 lg:order-1">
            <span className="inline-block text-primary font-bold tracking-widest uppercase text-xs mb-4">Mindful Travel Redefined</span>
            <h1 className="font-headline text-5xl lg:text-7xl font-extrabold text-on-surface leading-[1.1] mb-6 tracking-tighter">
              Find your <span className="text-primary italic font-light">sanctuary</span> in the journey.
            </h1>
            <p className="text-on-surface-variant text-lg lg:text-xl max-w-lg mb-10 leading-relaxed font-body">
              WanderMatch curates intentional travel experiences that reconnect you with nature and yourself. Discover quiet corners of the world designed for the soul.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/feed" className="bg-primary text-on-primary px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary-dim transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
                Explore Expeditions
                <span className="material-symbols-outlined">arrow_forward</span>
              </Link>
              <Link href="/create" className="bg-primary-container text-on-primary-container px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all">
                Create a Journey
              </Link>
            </div>
          </div>
          <div className="relative order-1 lg:order-2">
            <div className="aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl relative z-10 transform lg:rotate-2">
              <img alt="Serene mountain lake at dawn" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB8tzaqQINlKUh6YcJ5w-PTmP4Uqfu0kMSanIVT0m3De0TLNeheyTW5RoVO-HgkLJvlYbo_DUWXkW8ulDUos2v-FMEsqBsSNrVYBFcPYpD3YBl0O-uzU8Nca0CftX8eJVmBbDdgo0Rm2NvL7MJHuXgi0F8c7GBaPrw7vHWj0G56ua2hwKWieXZe_BXi53g5RY8ipdhU_xscP3iU1Ne4Zk6WyUUiLTylfp43INC80ycU5EWn4RPBQkjtAUZ9y0mY-mhzB_fb1gfByhs" />
            </div>
            {/* Asymmetrical Design Elements */}
            <div className="absolute -top-12 -right-12 w-64 h-64 sage-glow rounded-full opacity-20 blur-3xl"></div>
            <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-tertiary-container rounded-full opacity-30 blur-2xl"></div>
            <div className="absolute -bottom-4 right-4 bg-surface-container-lowest p-4 rounded-xl shadow-xl z-20 flex items-center gap-3 border border-outline-variant/10">
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">verified</span>
              </div>
              <div>
                <p className="text-xs font-bold text-on-surface">Verified Sanctuary</p>
                <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold mt-1">Sustainable & Authentic</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section: Designed for the Mindful Traveler */}
      <section className="bg-surface-container-low py-24 px-6 mt-12 rounded-[3rem] mx-4 max-w-[96vw] xl:mx-auto xl:max-w-7xl">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h2 className="font-headline text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tight">Designed for the Mindful Traveler</h2>
            <p className="text-on-surface-variant max-w-2xl mx-auto text-lg leading-relaxed">We prioritize depth over distance, ensuring every journey leaves you more fulfilled than you started.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-surface-container-lowest p-10 rounded-[2rem] shadow-sm border border-outline-variant/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-16 h-16 bg-primary-container rounded-2xl flex items-center justify-center mb-8">
                <span className="material-symbols-outlined text-primary text-3xl">diversity_3</span>
              </div>
              <h3 className="font-headline text-2xl font-bold mb-4">Authentic Connections</h3>
              <p className="text-on-surface-variant leading-relaxed">Join a community of like-minded explorers. Our group sizes are kept small to foster real conversations and lasting bonds.</p>
            </div>
            <div className="bg-surface-container-lowest p-10 rounded-[2rem] shadow-sm border border-outline-variant/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 md:translate-y-8">
              <div className="w-16 h-16 bg-tertiary-container rounded-2xl flex items-center justify-center mb-8">
                <span className="material-symbols-outlined text-tertiary-dim text-3xl">auto_awesome</span>
              </div>
              <h3 className="font-headline text-2xl font-bold mb-4">Curated Adventures</h3>
              <p className="text-on-surface-variant leading-relaxed">Forget cookie-cutter tours. We scout hidden gems and local secrets to bring you an editorial travel experience like no other.</p>
            </div>
            <div className="bg-surface-container-lowest p-10 rounded-[2rem] shadow-sm border border-outline-variant/10 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-16 h-16 bg-secondary-container rounded-2xl flex items-center justify-center mb-8">
                <span className="material-symbols-outlined text-secondary-dim text-3xl">eco</span>
              </div>
              <h3 className="font-headline text-2xl font-bold mb-4">Sustainable Travel</h3>
              <p className="text-on-surface-variant leading-relaxed">We believe in leaving no trace but making an impact. Our partnerships support local ecosystems and cultural preservation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works: 3-Step Visual Guide */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2">
            <h2 className="font-headline text-4xl lg:text-6xl font-extrabold text-on-surface mb-12 tracking-tighter leading-[1.1]">Your path to serenity is simple.</h2>
            <div className="space-y-12">
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center text-primary font-headline font-black text-2xl">1</div>
                <div>
                  <h4 className="font-headline text-2xl font-bold mb-3">Discover</h4>
                  <p className="text-on-surface-variant text-lg leading-relaxed">Browse our seasonally selected sanctuaries based on your preferred climate and energy level.</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center text-primary font-headline font-black text-2xl">2</div>
                <div>
                  <h4 className="font-headline text-2xl font-bold mb-3">Connect</h4>
                  <p className="text-on-surface-variant text-lg leading-relaxed">Match with fellow travelers who share your values and pace. Review detailed profiles and trip intentions.</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center text-primary font-headline font-black text-2xl">3</div>
                <div>
                  <h4 className="font-headline text-2xl font-bold mb-3">Explore</h4>
                  <p className="text-on-surface-variant text-lg leading-relaxed">Embark on your journey with a pre-vetted host and a carbon-neutral itinerary already handled.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:w-1/2 grid grid-cols-2 gap-4 relative">
            <div className="absolute inset-0 sage-glow opacity-5 blur-3xl -z-10 rounded-full"></div>
            <div className="space-y-4 pt-12">
              <img alt="Boutique lodging" className="rounded-[2rem] object-cover w-full h-[300px] shadow-lg" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDbOgxe4GNBaZuqih7TRo88YTnEEvkihbL35Rphf6W1wlRE5aASNI0JWt_VKghydXVj1UwetdTE2equa7P1dJuBo5ELUofYgooigekgHVhgPqyyDoe-YziL2izDFXbKcXE0yaK5a0-f7eUEEQRf7kXD83yAnCoGc3JegnRUv8tM7-Krs_NXACmbnRg7GcOQT_5yAcFtuRMqeUnOzYnYvmGSR4j_WQt9WQc5ZmirHH-8q1gM9w5Av899S73kr4EwZPG4BYZ6W6R8iUo" />
              <img alt="Yoga on mountain" className="rounded-[2rem] object-cover w-full h-[200px] shadow-lg" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAiBUDMSrlAZyevsQ5RYvvAPCmVhFv2rT-1cGlYUdFXd-7dYD1Xmc8ZSXJmrp62IlPBYYksoX1bQl5GZJfhIUIdnuLO4wy88hNXaLhzz5KFCEVlTNAhrd16UXOg7lr01XwNsj8S1PbhAewdAmXaVbbNw3Zmy0NWVfQIbAsqUhAyt7IetXEK59_VliYqz0oknjkysvhWWrGtvshcUodI4CbY2xpV-RdkJoItesI7-UkF_awfIWvQOV13XiMqx_M5lYRM6ys34WUNP8o" />
            </div>
            <div className="space-y-4">
              <img alt="Travelers walking" className="rounded-[2rem] object-cover w-full h-[200px] shadow-lg" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBcjK7Q1HUR50XWGKuKmJNM_A-2z-UChkReLqn5uoJ5vmOsaFaYe8yWUge7YylHIr5Rk2o7ThPMWkJGQkJ9KOtJtMm6h3rZvDR-qi3X-4EF6I6AF9Y4ByiKqy0FQp36cGUc8gVygekMytMDTfcyYJ0cWSUTBV2d3-C1qL-8JUFaXZIebIaTemuaMMJCOH70ixtEikimtqSicLuTXTyOy7OkHjO00aZtkuEhGPS4o2obtIXj8DtxY_i5U7OR95XQNGchNXkOgWTt-F4" />
              <img alt="Forest stream" className="rounded-[2rem] object-cover w-full h-[300px] shadow-lg" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKMpa2vLcR2Th0eX67aLpuBm3bUpgDvLthQeH_8g5pqSvgr9G7xs_VLy1VYYYi3l3wxsQiEatlMBs8erdadqKVly_WVViZmtbyD34EHaKOJTwxuXhB88E7jasiGnPEZ2HwE3_IWvDEQr8T-0oR_szfmFMZ4FibuLp5d8xXKvG1bIVbSlS7xILupzQhOeiy7FPvU33Aq0Ek0lAkwfi-a0D6BZ99wxUys21xGxgrZP7Xyso1cz6F4N-PUbEmtqgZ8ukJ2csJuWjAeow" />
            </div>
          </div>
        </div>
      </section>

      {/* Current Expeditions: Marquee Gallery */}
      <section className="bg-surface-container py-32 rounded-[3rem] mx-4 max-w-[96vw] xl:mx-auto xl:max-w-7xl mb-24 overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="font-headline text-4xl lg:text-5xl font-extrabold text-on-surface tracking-tighter mb-4">Current Expeditions</h2>
              <p className="text-on-surface-variant text-lg">Limited seats available for our upcoming seasonal departures.</p>
            </div>
            <Link href="/feed" className="hidden md:flex items-center gap-2 text-primary font-bold hover:underline text-lg">
              View All Destinations <span className="material-symbols-outlined">chevron_right</span>
            </Link>
          </div>
        </div>

        <div className="w-full relative px-6 md:px-0">
           <div className="flex w-max animate-marquee gap-8">
              {[1, 2].map((group) => (
                 <div key={group} className="flex gap-8 px-4 shrink-0">
                    {EXPEDITIONS.map(exp => (
                       <div key={exp.id} className="w-[320px] md:w-[400px] shrink-0 bg-surface-container-lowest rounded-[2rem] overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-500 border border-outline-variant/10">
                          <div className="relative h-72 overflow-hidden">
                            <img alt={exp.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={exp.img} />
                            <div className="absolute top-6 left-6">
                              <span className={`${exp.tagColor} backdrop-blur-sm px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm`}>{exp.tag}</span>
                            </div>
                          </div>
                          <div className="p-8">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-headline text-2xl font-bold text-on-surface">{exp.title}</h3>
                            </div>
                            <div className="flex items-center gap-2 text-primary font-bold text-sm mb-6 bg-primary-container/30 w-max px-3 py-1.5 rounded-lg">
                              <span className="material-symbols-outlined text-[16px]">location_on</span>
                              {exp.location}
                            </div>
                            <p className="text-on-surface-variant line-clamp-2 mb-8 leading-relaxed">{exp.desc}</p>
                            <Link href="/feed" className="block text-center w-full py-4 rounded-xl border-2 border-primary text-primary font-extrabold hover:bg-primary hover:text-on-primary transition-all">View Itinerary</Link>
                          </div>
                       </div>
                    ))}
                 </div>
              ))}
           </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="font-headline text-5xl lg:text-7xl font-extrabold text-on-surface mb-8 tracking-tighter leading-[0.9]">Ready to plant the seed of <span className="text-primary italic font-light">journey?</span></h2>
          <p className="text-on-surface-variant text-xl lg:text-2xl mb-12 max-w-2xl mx-auto leading-relaxed">
            Join a community that values the destination as much as the internal change it brings. Your sanctuary is waiting.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/auth/signup" className="w-full sm:w-auto bg-primary text-on-primary px-12 py-6 rounded-xl font-headline font-extrabold text-xl hover:bg-primary-dim transition-all shadow-xl shadow-primary/20 hover:-translate-y-1">
              Join WanderMatch
            </Link>
            <Link href="/feed" className="w-full sm:w-auto bg-surface-container-lowest border-2 border-outline-variant/20 text-on-surface px-12 py-6 rounded-xl font-headline font-bold text-xl hover:bg-surface-container-low transition-all">
              Browse Expeditions
            </Link>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 top-0 sage-glow opacity-5 -z-10 bg-cover"></div>
        <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-primary opacity-10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-1/4 h-1/4 bg-tertiary-container opacity-20 blur-[100px] rounded-full pointer-events-none"></div>
      </section>

      {/* Massive Footer included here since layout just has a tiny copyright footer */}
      <footer className="bg-surface-container-lowest w-full pt-24 pb-12 px-10 border-t border-outline-variant/10 mt-12 rounded-t-[3rem]">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 max-w-7xl mx-auto font-body text-sm font-medium tracking-wide">
          <div className="max-w-sm">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary text-3xl">nature</span>
              <span className="text-2xl font-headline font-extrabold text-on-surface tracking-tighter">WanderMatch</span>
            </div>
            <p className="text-on-surface-variant leading-relaxed mb-6 font-medium">
              Find your sanctuary in the journey. We are a boutique travel collective dedicated to mindful exploration and global restoration.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-12 flex-1 justify-end md:pl-16">
            <div>
              <h5 className="font-bold text-on-surface mb-6 uppercase tracking-widest text-xs">Community</h5>
              <ul className="space-y-4">
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Sustainability</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Ambassadors</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Events</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-on-surface mb-6 uppercase tracking-widest text-xs">Platform</h5>
              <ul className="space-y-4">
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Terms</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Support</Link></li>
              </ul>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <h5 className="font-bold text-on-surface mb-6 uppercase tracking-widest text-xs">Company</h5>
              <ul className="space-y-4">
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Careers</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">About</Link></li>
                <li><Link href="/" className="text-on-surface-variant hover:text-primary transition-colors">Journal</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
