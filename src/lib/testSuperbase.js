import { supabase } from "./supabase";

export async function testProperties() {
  const { data, error } = await supabase
    .from("properties")
    .select("*");

  console.log("SUPABASE PROPERTIES:", data);
  console.log("SUPABASE ERROR:", error);
}