{ pkgs ? import <nixpkgs> { } }:
pkgs.mkShell { packages = [ pkgs.nodejs_26 pkgs.shellcheck pkgs.rsync ]; }
