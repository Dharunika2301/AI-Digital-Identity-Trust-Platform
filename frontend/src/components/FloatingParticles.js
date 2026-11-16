function FloatingParticles() {

  return (

    <>
      {[...Array(25)].map(
        (_, index) => (

          <div
            key={index}
            style={{
              position: "fixed",
              width: "8px",
              height: "8px",
              background:
                "rgba(255,255,255,0.4)",
              borderRadius: "50%",
              left:
                Math.random() * 100 +
                "%",
              top:
                Math.random() * 100 +
                "%",
              animation:
                `float ${
                  5 +
                  Math.random() * 10
                }s infinite`
            }}
          />

        )
      )}
    </>

  );

}

export default FloatingParticles;