import { motion } from "framer-motion";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Calendar } from "lucide-react";

interface Test {
  id: number;
  name: string;
  date: string;
  questions: number;
  duration: string;
  status: "Scheduled" | "Available";
}

const mockTests: Test[] = [];

export function PublishedTests() {
  return (
    <div className="relative py-12">
      {/* Title with glowing underline */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <h2 className="text-4xl font-bold mb-4 flex items-center justify-center gap-3">
          <Calendar className="w-8 h-8 text-primary" />
          Published / Upcoming Tests
        </h2>
        <motion.div
          className="h-1 w-32 mx-auto rounded-full bg-gradient-to-r from-primary via-accent to-primary"
          animate={{
            boxShadow: [
              "0 0 20px rgba(139, 92, 246, 0.3)",
              "0 0 40px rgba(139, 92, 246, 0.6)",
              "0 0 20px rgba(139, 92, 246, 0.3)",
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>

      {/* Floating particles background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 0.8, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Test Cards Container - Continuous Loop */}
      <div className="relative min-h-[400px] overflow-hidden">
        {/* Gradient overlays for fade effect */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none" />

        {mockTests.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center h-[400px]"
          >
            <GlassCard className="p-8 text-center max-w-md">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Tests Available</h3>
              <p className="text-sm text-muted-foreground">
                Published and upcoming tests will appear here. Check back soon!
              </p>
            </GlassCard>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
            {mockTests.map((test, index) => (
            <motion.div
              key={test.id}
              initial={{ opacity: 0, y: 100 }}
              animate={{
                opacity: [0, 1, 1, 1, 0],
                y: [100, 0, -100, -200, -300],
                scale: [0.8, 1, 1, 1, 0.8],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
                delay: index * 2,
                ease: "linear",
              }}
              whileHover={{
                scale: 1.05,
                rotateY: 5,
                rotateX: 5,
                transition: { duration: 0.3 },
              }}
              className="perspective-1000"
            >
              <GlassCard
                glow
                hover
                className="group cursor-pointer relative overflow-hidden"
              >
                {/* Magnetic glow effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ filter: "blur(20px)" }}
                />

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-xl mb-2 text-gradient">
                        {test.name}
                      </h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(test.date).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <motion.div
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        test.status === "Available"
                          ? "bg-primary/20 text-primary border border-primary/30"
                          : "bg-accent/20 text-accent border border-accent/30"
                      }`}
                      animate={{
                        boxShadow:
                          test.status === "Available"
                            ? [
                                "0 0 10px rgba(139, 92, 246, 0.3)",
                                "0 0 20px rgba(139, 92, 246, 0.6)",
                                "0 0 10px rgba(139, 92, 246, 0.3)",
                              ]
                            : undefined,
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {test.status}
                    </motion.div>
                  </div>

                  {/* Details */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      {test.questions} questions
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {test.duration}
                    </span>
                  </div>

                  {/* Button */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-medium shadow-lg group-hover:shadow-primary/50 transition-shadow duration-300">
                      Start Test
                    </Button>
                  </motion.div>
                </div>

                {/* Cursor trail effect */}
                <motion.div
                  className="absolute w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none opacity-0 group-hover:opacity-100"
                  style={{
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                />
              </GlassCard>
            </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
