import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-2 group-[.toaster]:border-dashed group-[.toaster]:border-foreground group-[.toaster]:shadow-[8px_8px_0_hsl(var(--foreground))] group-[.toaster]:rounded-none group-[.toaster]:font-mono group-[.toaster]:tracking-[0.1em]",
          title: "group-[.toast]:text-[13px] group-[.toast]:font-bold group-[.toast]:uppercase",
          description: "group-[.toast]:text-muted-foreground group-[.toast]:text-[11px]",
          actionButton: "group-[.toast]:bg-foreground group-[.toast]:text-background group-[.toast]:rounded-none group-[.toast]:text-[10px] group-[.toast]:tracking-widest",
          cancelButton: "group-[.toast]:bg-transparent group-[.toast]:text-muted-foreground group-[.toast]:rounded-none group-[.toast]:border group-[.toast]:border-border group-[.toast]:text-[10px]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
