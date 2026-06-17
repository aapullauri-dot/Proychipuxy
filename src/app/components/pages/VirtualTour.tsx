import "aframe";

export default function VirtualTour() {
  return (
    <a-scene>
      <a-sky src="/planta360.jpg"></a-sky>

      <a-camera position="0 1.6 0"></a-camera>
    </a-scene>
  );
}