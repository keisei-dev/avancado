export const POST_REPORT_REASONS = [
  {
    label: "Spam or misleading content",
    description: "The post contains spam, a scam, or misleading information",
  },
  {
    label: "Harassment or inappropriate content",
    description: "The post targets someone or contains offensive material",
  },
  {
    label: "Animal welfare concern",
    description: "The post suggests an animal may be at risk",
  },
  { label: "Other", description: "Something else is wrong with this post" },
] as const;
