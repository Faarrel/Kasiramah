// The whole app is the web build in ../dist; Rust only hosts it in a native window.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .run(tauri::generate_context!())
    .expect("error while running Kasiramah");
}
