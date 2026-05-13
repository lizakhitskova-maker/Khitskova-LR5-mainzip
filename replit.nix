# блок определения пакетов
{ pkgs }: { #аргумент pkgs – набор пакетов Nix
  deps = [ # список зависимостей (пакетов)
    pkgs.replitPackages.prybar-python310 # пакет для поддержки Python 3.10 в Replit
    pkgs.replitPackages.stderred # пакет для цветного вывода stderr
  ]; 
}