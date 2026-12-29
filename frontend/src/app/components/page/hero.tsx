import Container from "../layout/container";
import { VideoDemo } from "./video-demo";

const Hero = () => (
  <Container>
    <h1>Stundenliste in 1 Minute</h1>
    <p className="fs-5 col-md-10">
      Erstelle mit nur wenigen Klicks Auflistungen deiner Arbeitszeit auf Basis deiner in{" "}
      <em>KaPlan</em> hinterlegten Termine. Lade sie als PDF herunter und sende sie direkt ans
      Pfarrbüro.
    </p>
    <p className="fs-5 col-md-10">
      Ein Tool für alle, die <q>kein Plan</q> haben, wie sie schnell und unkompliziert an eine
      Stundenliste kommen.
    </p>
    <VideoDemo />
  </Container>
);

export default Hero;
