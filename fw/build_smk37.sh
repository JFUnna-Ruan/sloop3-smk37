#!/bin/sh
# The SMK-37 build (NOT tested on hardware, and never compiled here: no pi32v2 toolchain was at hand). Same as fw/build.sh
# with -DBOARD_SMK37: hal/smk37/ in place of the FM-1's board, adc, panel and uart; the flash map of core/flashmap.h.
# It makes build/fw-smk37/fw.area only: the installer for the SMK's update loader (36 blocks, SMK-37 Pro_9XY) is not
# written yet (docs/smk37/README.md), so nothing here can be installed.   fw/build_smk37.sh [LLVM_BIN]
set -eu
TC=${1:-${PI32V2_LLVM:-toolchain/bin}}
O=build/fw-smk37; rm -rf $O; mkdir -p $O/o
CF="-DBOARD_SMK37 ${SMK_ELITE:+-DSMK_ELITE} ${BOOT_DIAG:+-DBOOT_DIAG} ${SX_DIAG_WHEELS:+-DSX_DIAG_WHEELS} ${SX_DIAG_NOMOD:+-DSX_DIAG_NOMOD} ${SX_DIAG_NOSAVE:+-DSX_DIAG_NOSAVE} ${SX_DIAG_PADS:+-DSX_DIAG_PADS} ${SX_DIAG_LEDS:+-DSX_DIAG_LEDS} -mcpu=ac791n -O2 -ffreestanding -fno-builtin -ffunction-sections -fdata-sections -Wall -Wextra -Wno-unused-parameter"
for f in engine/sound.c engine/fx.c engine/common.c engine/va.c engine/drum.c engine/fm.c engine/lofi.c engine/pd.c engine/wheel.c engine/noise.c engine/voice.c engine/trio.c engine/phys.c engine/fm6.c engine/sample.c engine/grain.c engine/trackfx.c engine/engines.c core/libc.c hal/fm1/audio.c; do
  "$TC/clang" $CF -c $f -o $O/o/$(basename $f .c).o
done
# the interface and the projects: small rather than fast (they run between audio blocks, with time to spare); the
# master bus too (its loops run once a block, on the mix: not per voice); the hardware's drivers
for f in engine/drumkits.c engine/fm6_patches.c engine/slice.c hal/fm1/irq.c hal/fm1/cpu1.c hal/fm1/flash.c hal/fm1/usb.c hal/smk37/uart.c hal/fm1/sys.c \
         engine/master.c engine/texture.c seq/seq.c app/store.c app/harmony.c app/arp.c app/midi.c app/psound.c fw/main.c; do
  "$TC/clang" $(echo "$CF" | sed 's/-O2/-Os/') -c $f -o $O/o/$(basename $f .c).o
done
# what runs seldom, or once a screen: the smallest (3.1.6: the room for the visualiser)
for f in hal/smk37/board.c hal/smk37/compat.c hal/smk37/panel.c hal/smk37/smk_logic.c engine/slice_scan.c app/demo_song.c app/fonts.c app/presets.c app/preset_data.c app/sloopimport.c app/sloop_kinds.c app/usersnd.c \
         app/xbank.c app/dx7_default.c app/engdesc.c app/project.c app/gfx.c app/vis.c app/ui.c app/edproto.c app/ota.c; do
  "$TC/clang" $(echo "$CF" | sed 's/-O2/-Oz/') -c $f -o $O/o/$(basename $f .c).o
done
"$TC/clang" -mcpu=ac791n -c hal/fm1/ramapp_start.S -o $O/o/start.o
"$TC/clang" -mcpu=ac791n -DCPU1_USTACK=3584 -DCPU1_SSTACK=256 -c hal/fm1/cpu1_entry.S -o $O/o/cpu1_entry.o
"$TC/clang" -mcpu=ac791n -c hal/fm1/irq.S -o $O/o/irq_s.o
RT=$(dirname "$TC")/lib/clang/23/lib/pi32v2/libclang_rt.builtins.a
# the firmware itself, linked for RAM as the RAM apps
"$TC/ld.lld" -O2 -T fw/ram.ld --gc-sections -o $O/ram.elf $O/o/*.o "$RT"
"$TC/llvm-objcopy" -O binary --only-section=.entry --only-section=.text --only-section=.data $O/ram.elf $O/ram.bin
"$TC/llvm-objcopy" -O binary --only-section=.xtext $O/ram.elf $O/xcode.bin
# the entry's own words (hal/fm1/ramapp_start.S) on a word: a word stored off it faults at the very start (3.0)
"$TC/llvm-nm" $O/ram.elf | python3 -c "import sys; a=[int(l.split()[0],16) for l in sys.stdin if l.split()[-1]=='__caller_sp']; sys.exit('__caller_sp is not on a word' if not a or a[0]%4 else 0)"
# the flash window's rule: nothing that runs while a save has it off may be in it, or read it
python3 tools/xipcheck.py $O/ram.elf "$TC"
# (3.4.1) the stacks' worst case against their room (the main stack, the interrupts', the second core's)
STACK_CPU1=4096 python3 tools/stackcheck.py $O/ram.elf "$TC" > $O/stack.txt || { cat $O/stack.txt; exit 1; }
# app.bin: the XIP stub and the RAM image after it, packed (3.2: tools/lz4pack.py, unpacked by fw/unpack.c at the start;
# tests/unpack_test.c runs that same code on the PC over this very image, and over damaged ones)
python3 tools/lz4pack.py $O/ram.bin $O/ram.pk
cc -O1 -g -std=c11 -Wall -Wextra -fsanitize=address,undefined -fno-sanitize-recover=undefined -o build/unpack_test tests/unpack_test.c
ASAN_OPTIONS=detect_leaks=0 ./build/unpack_test $O/ram.pk $O/ram.bin
"$TC/clang" -mcpu=ac791n -Os -ffreestanding -fno-builtin -Wall -Wextra -c fw/unpack.c -o $O/unpack.o
test -z "$("$TC/llvm-nm" -u $O/unpack.o)" || { echo "fw/unpack.c calls something"; exit 1; }
# BOOT_DIAG: the sum of the RAM image's words, which the stub checks its copy against (fw/xip.S)
XS=""
[ -n "${BOOT_DIAG:-}" ] && XS="-DXSUM=$(python3 -c "
import struct; b=open('$O/ram.bin','rb').read(); b+=bytes(-len(b)%4); print(hex(sum(struct.unpack('<%dI'%(len(b)//4),b))&0xFFFFFFFF))")"
"$TC/clang" -mcpu=ac791n ${BOOT_DIAG:+-DBOOT_DIAG} -DPACKED -DPAYLOAD="\"$O/ram.pk\"" -DXCODE="\"$O/xcode.bin\"" -c fw/xip.S -o $O/xip.o
"$TC/ld.lld" -T fw/xip.ld -o $O/app.elf $O/xip.o $O/unpack.o
"$TC/llvm-objcopy" -O binary $O/app.elf $O/app.bin
# the area: the firmware, then the sample bank at flash 0x49400 (3.4.2) (assets/samples.bin, tools/mksamples.py); the projects
# begin at 0x7A000 (app/store.h): the area, from 0x4000, must end before
# (SMK-37: the area runs to 0x9D000, so the sample bank sits 16 KB later: more room for the firmware; core/flashmap.h FM_BANK_REL)
MKFW_BANK_AT=0x49400 MKFW_KIT_AT=0x78000 MKFW_AREA_END=0x99000 python3 tools/mkfw.py $O/app.bin $O/fw.area assets/samples.bin assets/unnadrum.slot
test $(wc -c < $O/fw.area) -le $((0x9D000 - 0x4000)) || { echo "the area would run into the FM6 bank and SYN kits (0x9D000, core/flashmap.h)"; exit 1; }
"$TC/llvm-size" $O/ram.elf | tail -1
echo "Sloop3-Smk37: fw.area built: $O/fw.area. Package it with tools/mkfwsc_smk37.py (Sloop3-Smk37.fwsc); never write an --emu-test package to a unit."
