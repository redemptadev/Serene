import { supabase } from "./supabase";

export async function getProperties() {
  const { data, error } = await supabase
    .from("properties")
    .select("*");

  if (error) {
    console.error("SUPABASE ERROR:", error);
    throw error;
  }

  console.log("SUPABASE PROPERTIES:", data);

  return data || [];
}