import { Link } from "wouter";
import { motion } from "framer-motion";
import { Map, Compass, Route, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="relative min-h-screen md:min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Wash */}
        <div className="absolute inset-0 z-0">
          {/* landing page hero scenic mountain landscape */}
          <img 
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop" 
            alt="Hero landscape" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 font-medium text-xs sm:text-sm mb-6 sm:mb-8 shadow-2xl"
          >
            <Compass className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            <span>Discover the world, one stop at a time</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight leading-tight max-w-4xl"
          >
            Map your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">journey</span><br/>
            share the story.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed px-2"
          >
            Track your road trips, pinpoint your favorite stops, upload photos, and build an interactive timeline of your adventures to share with friends.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 w-full sm:w-auto max-w-sm sm:max-w-none justify-center"
          >
            <Link href="/explore" className="w-full sm:w-auto">
              <Button size="lg" className="rounded-2xl sm:rounded-full px-6 sm:px-8 h-12 sm:h-14 text-base sm:text-lg font-semibold bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 border-0 hover:-translate-y-1 transition-all w-full">
                Explore Trips
              </Button>
            </Link>
            <Link href="/my-trips" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="rounded-2xl sm:rounded-full px-6 sm:px-8 h-12 sm:h-14 text-base sm:text-lg font-semibold bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-white/30 hover:-translate-y-1 transition-all w-full">
                Start Planning
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 sm:py-24 bg-background relative z-10">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3 sm:mb-4">Everything for the road</h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Built for travelers who want more than just a list of places.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Map,
                title: "Interactive Routing",
                desc: "Drop pins on a beautiful map and we'll automatically connect them into a visual route."
              },
              {
                icon: Camera,
                title: "Photo Galleries",
                desc: "Attach memories directly to the locations where they happened for context."
              },
              {
                icon: Route,
                title: "Rich Timelines",
                desc: "Every trip generates a chronological timeline of your stops and stories."
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 sm:mb-6">
                  <feature.icon className="w-6 h-6 sm:w-7 sm:h-7 text-primary" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold font-display mb-2 sm:mb-3">{feature.title}</h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
