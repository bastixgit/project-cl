import { Link } from "wouter";
import { motion } from "framer-motion";
import { Map, Compass, Route, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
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

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 font-medium text-sm mb-8 shadow-2xl"
          >
            <Compass className="w-4 h-4 text-primary" />
            <span>Discover the world, one stop at a time</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight leading-tight max-w-4xl"
          >
            Map your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">journey</span><br/>
            share the story.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="mt-6 text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed"
          >
            Track your road trips, pinpoint your favorite stops, upload photos, and build an interactive timeline of your adventures to share with friends.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="mt-10 flex flex-col sm:flex-row gap-4"
          >
            <Link href="/explore">
              <Button size="lg" className="rounded-full px-8 h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20 border-0 hover:-translate-y-1 transition-all w-full sm:w-auto">
                Explore Trips
              </Button>
            </Link>
            <Link href="/my-trips">
              <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-lg font-semibold bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-white/30 hover:-translate-y-1 transition-all w-full sm:w-auto">
                Start Planning
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-background relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">Everything for the road</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Built for travelers who want more than just a list of places.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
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
                className="bg-card p-8 rounded-3xl border border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
