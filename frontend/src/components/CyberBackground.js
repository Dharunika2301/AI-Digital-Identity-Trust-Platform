import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";

function CyberBackground() {

  const particlesInit = async (main) => {
    await loadFull(main);
  };

  return (

    <Particles
      id="tsparticles"

      init={particlesInit}

      options={{

        fullScreen: {
          enable: true,
          zIndex: -1
        },

        background: {
          color: {
            value: "#0f172a"
          }
        },

        particles: {

          number: {
            value: 80
          },

          color: {
            value: "#3b82f6"
          },

          links: {
            enable: true,
            color: "#60a5fa",
            distance: 150,
            opacity: 0.3
          },

          move: {
            enable: true,
            speed: 1
          },

          opacity: {
            value: 0.5
          },

          size: {
            value: 3
          }

        }

      }}
    />

  );

}

export default CyberBackground;