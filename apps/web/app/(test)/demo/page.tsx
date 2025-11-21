"use client";

import { useDemo } from "@/hooks/use-demo";
import { Button } from "@/components/ui/button";

export default function Page() {
  const [sendMessage] = useDemo();

  return (
    <>
      Japtor
      <Button
        onClick={() => {
          sendMessage("Japtor");
        }}
      >
        Japtor
      </Button>
    </>
  );
}
