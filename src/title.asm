; The title screen: a word or two in big blocks, two figures from the game walking
; up and down, and a menu of what the console's switches can do. Behind it, a page that
; says how to play.
;
; All of this is our own work. Everything that differs from game to game (the word,
; the colours, the figures, the menu's words) is filled in by src/make.js, which also
; writes the code that starts the game. It is in pieces that each begin on a page
; (256 bytes) and may be put on any other, so that make.js can keep them out of the way
; of the places the game needs.

    MAC PIECE
Before{1}
    align 256
Piece{1}
    ENDM

    processor 6502

VSYNC   = $00
VBLANK  = $01
WSYNC   = $02
NUSIZ0  = $04
NUSIZ1  = $05
COLUP0  = $06
COLUP1  = $07
COLUPF  = $08
COLUBK  = $09
CTRLPF  = $0A
REFP0   = $0B
REFP1   = $0C
PF0     = $0D
PF1     = $0E
PF2     = $0F
RESP0   = $10
AUDC0   = $15
AUDF0   = $17
AUDV0   = $19
GRP0    = $1B
GRP1    = $1C
HMP0    = $20
HMP1    = $21
VDELP0  = $25
VDELP1  = $26
HMOVE   = $2A
HMCLR   = $2B
INPT4   = $3C
SWCHA   = $0280
SWCHB   = $0282
INTIM   = $0284
TIM64T  = $0296

; --- the title's memory ---
VALS    = $80           ; what is chosen: game, left switch, right switch, TV type
TICK    = $84
PREV    = $85           ; joystick, button and SELECT, last time
HELD    = $86
ARMED   = $87           ; the button has been up since we got here
GO      = $88
BEEP    = $89
CUR     = $8A           ; the line of the menu being changed
WALK    = $8B           ; how far along the figures are
BACKW   = $8C           ; 0 going right, 8 going left
XA      = $8D           ; the two figures across the screen. In this order
XB      = $8E
SA      = $90           ; pointers to their shapes
SB      = $92
TMP     = $94
TMP2    = $95
CNT     = $96
ROW     = $97
P       = $98           ; six pointers for the line being drawn
DIG     = $A4           ; two columns for the game's number
HELP    = $AE           ; 0 the title, 1 the page about how to play, 3 the QR code behind that.
                        ; 2 and 4 are the same two when they came by themselves
IDLE    = $AF           ; how long nobody has touched anything, in 256 frames

    org BASE
; --- filled in by make.js ---
Piece0
Par
PF0L    ds 16           ; the word, sixteen rows of four lines, from the bottom
PF1L    ds 16
PF2L    ds 16
PF0R    ds 16
PF1R    ds 16
PF2R    ds 16
NameCol ds 16
Most    ds 4            ; how many choices each of VALS has (0 or 1: not on the menu)
Kind    ds 6            ; what each line of the menu is, see below
Frames  ds 1            ; frames in the walk, less one: 0, 1 or 3
SizeA   ds 1            ; NUSIZ for each figure
SizeB   ds 1
Apart   ds 1            ; from the second figure to the first
FarEnd  ds 1            ; where they turn round
TurnsA  ds 1            ; 8 if the figure faces the way it goes
TurnsB  ds 1
Start   ds 4            ; what is chosen at first. $FF: as the switch is
Top     ds 1            ; the timer above and below the picture
Bottom  ds 1
Bright  ds 1            ; colours of the menu: the line being changed, the others, FIRE STARTS
Dull    ds 1
Hint    ds 1
Extra   ds 1            ; how many times to wait below the picture: 1, or 2 for PAL
HasHelp ds 1            ; what down opens: 1 the page about how to play, 3 the QR code if there is no page, 0 nothing
Shows   ds 1            ; 2, or 3 with a QR code: how many screens take turns
Home    ds 1            ; where a press on the QR code goes: 1 the page about how to play, 0 the title
Hinted  ds 1            ; 1 if the last line of the menu takes turns with the words about that page
    PIECE 1
ShapeA  ds 8            ; where the shapes are: low, high for each of four frames
ShapeB  ds 8
WordLo  ds 9            ; FIRE STARTS, then B and A for left, right and TV, then nothing, then DOWN: HELP
WordHi  ds 9
Digits                  ; 0 to 9, three dots wide, five rows from the bottom, then a space
    .byte %111,%101,%101,%101,%111
    .byte %111,%010,%010,%110,%010
    .byte %111,%100,%111,%001,%111
    .byte %111,%001,%111,%001,%111
    .byte %001,%001,%111,%101,%101
    .byte %111,%001,%111,%100,%111
    .byte %111,%101,%111,%100,%111
    .byte %001,%001,%001,%001,%111
    .byte %111,%101,%111,%101,%111
    .byte %111,%001,%111,%101,%111
Blank .byte 0,0,0,0,0
GA  .byte %11101010,%10101010,%10101110,%10001010,%11101110
ME  .byte %10101110,%10101000,%11101100,%11101000,%10101110
KindVal .byte $FF,0,$FF,1,2,3,$FF      ; which of VALS a kind of line belongs to
; kinds: 0 nothing, 1 GAME and a number, 2 the game's name, 3 left, 4 right, 5 TV, 6 FIRE STARTS

    PIECE 2
Title
    sei
    cld
    ldx #$FF
    txs
    inx
    txa
T_Clear sta $00,x
    inx
    bne T_Clear
    ldx #3
T_Set
    lda Start,x
    bpl T_Put
    lda SWCHB           ; as the console's own switch is now
    and SwBit,x
    beq T_Put
    lda #1
T_Put
    sta VALS,x
    dex
    bpl T_Set
    inx
T_Cur lda Most,x        ; the first line that can be changed
    cmp #2
    bcs T_Got
    inx
    cpx #4
    bne T_Cur
T_Got
    stx CUR
    jmp Frame
SwBit .byte 0,$40,$80,$08

    PIECE 3
Frame
    lda #2
    ldx #3
    sta WSYNC
    sta VBLANK
    sta WSYNC
    sta VSYNC
F_Sync sta WSYNC
    dex
    bne F_Sync
    stx VSYNC
    lda Top
    sta TIM64T

    inc TICK
    bne F_Busy
    lda HasHelp         ; left alone for a while, the title and the page take turns
    beq F_Busy
    inc IDLE
    lda IDLE
    cmp #4
    bcc F_Busy
    lda #0
    sta IDLE
    lda HELP
    lsr
    bcs F_Busy          ; (but not if somebody asked for one)
    adc #1
    cmp HasHelp         ; (no page: straight to the code)
    bcs F_Any
    lda #2
F_Any
    cmp Shows
    bcc F_Next
    lda #0
F_Next
    asl
    sta HELP
F_Busy
    jsr Controls
    lda HELP
    beq F_Title
    cmp #3
    bcs F_Code
    jmp Help
F_Code
    jmp Code
F_Title
    jsr Number
    jsr March

    lda #0
    sta VDELP0
    sta VDELP1
    ldx #1              ; put the figures in place
F_Place lda XA,x
    jsr Place
    dex
    bpl F_Place
    sta WSYNC
    sta HMOVE

F_Wait lda INTIM
    bne F_Wait
    sta WSYNC
    sta VBLANK

; --- the picture, 192 lines. First the word ---
    sta CTRLPF
    ldx #15
    ldy #63
N_Line lda NameCol,x
    sta WSYNC
    sta COLUPF
    lda PF0L,x
    sta PF0
    lda PF1L,x
    sta PF1
    lda PF2L,x
    sta PF2
    nop
    lda PF0R,x
    sta PF0
    lda PF1R,x
    sta PF1
    nop
    lda PF2R,x
    sta PF2
    dey
    tya
    and #3
    cmp #3
    bne N_Line
    dex
    bpl N_Line
    ldx #0
    sta WSYNC
    stx PF0
    stx PF1
    stx PF2
    ldx #2
    jsr Skip

; the figures, 32 lines
    ldy #31
    lda (SA),y
    tax
ColA lda Par,y          ; (make.js sets these two addresses)
W_Line sta WSYNC
    stx GRP0
    sta COLUP0
    lda (SB),y
    sta GRP1
ColB lda Par,y
    sta COLUP1
    dey
    bmi W_Done
    lda (SA),y
    tax
ColA2 lda Par,y
    jmp W_Line
W_Done
    iny
    sta WSYNC
    sty GRP0
    sty GRP1
    sty GRP0            ; (again, for the delayed copy of the other)
    sty REFP0
    sty REFP1
    sta HMCLR

    lda #3              ; now the sprites become the letters
    sta NUSIZ0
    sta NUSIZ1
    sta VDELP0
    sta VDELP1
    ldx #0
    lda #59
    jsr Place
    inx
    lda #67
    jsr Place
    sta WSYNC
    sta HMOVE
    ldx #2
    jsr Skip

; the menu: six lines of words, fourteen TV lines each
    ldx #0
M_Row stx ROW
    sta WSYNC
    jsr Words           ; about a line and a half
    sta WSYNC
    lda #4
    sta CNT
    jsr Letters
    ldx ROW
    inx
    cpx #6
    bne M_Row
    sta WSYNC

; --- below the picture ---
Low
    lda #2
    sta VBLANK
    sta WSYNC           ; the timer is always set at the same place on a line, wherever we came from
    ldx Extra
F_Low
    lda Bottom
    sta TIM64T
    cpx #1
    bne F_Over
    lda GO
    bne Leave
    jsr Sound
F_Over lda INTIM
    bne F_Over
    sta WSYNC
    dex
    bne F_Low
    jmp Frame

; off to the game: the choices go in the registers, and make.js's code does the rest
Leave
    lda #0
    sta AUDV0
    ldx VALS+1          ; the switches: bit 2 left, bit 4 right, bit 5 TV type
    beq L_1
    lda #$04
L_1 ldx VALS+2
    beq L_2
    ora #$10
L_2 ldx VALS+3
    beq L_3
    ora #$20
L_3 tay
    lda TICK
    tax
    tya
    ldy VALS
Exit jmp Par            ; (make.js sets this address)

    PIECE 4
; --- the joystick and the switches ---
Controls
    lda SWCHB           ; RESET starts at once
    lsr
    bcs C_NoRes
    lda PREV            ; (but not if it was down when we got here)
    beq C_NoRes
C_Go
    lda #1
    sta GO
    rts
C_NoRes
    lda SWCHB
    lsr
    lsr                 ; SELECT, in the carry
    lda SWCHA
    and #$F0
    bcc C_Sel
    ora #$01            ; bit 0: SELECT is up
C_Sel
    bit INPT4
    bpl C_Down
    ora #$02            ; bit 1: the button is up
C_Down
    ldx PREV
    stx TMP
    sta PREV
    tay
    and #$02
    beq C_Stick
    txa                 ; the button is up. Was it down, and pressed since we got here?
    and #$02
    bne C_Up
    lda ARMED
    beq C_Up
    lda HELP
    beq C_Go
    bne C_Shut
C_Up
    lda #1
    sta ARMED
C_Stick
    txa                 ; the first time: only look
    beq C_Quit
    cpy TMP
    beq C_Same
    lda #0
    sta HELD
    sta IDLE
    beq C_Act
C_Same
    inc HELD
    lda HELD
    cmp #26
    bcc C_Quit
    lda #20
    sta HELD
C_Act
    lda HELP
    beq C_Menu
    lda HELD            ; on the page, anything new goes back
    bne C_Quit
    tya
    and #$F1
    cmp #$F1
    beq C_Quit
C_Shut
    jsr Turn
    jmp C_Beep
C_Open                  ; down, past the last line. Not by holding it
    lda HELD
    bne C_Quit
    lda HasHelp
    beq C_Quit
    sta HELP
    jmp C_Beep
C_Quit
    rts
C_Menu
    tya
    ldx CUR
    lsr
    bcs C_NoSel
    ldx #0              ; SELECT always changes the game
    beq C_Next
C_NoSel
    tya
    bpl C_Next          ; right
    asl
    bpl C_Back          ; left
    asl
    bpl C_Lower
    asl
    bmi C_Out
C_Upper                 ; up and down: to another line that can be changed
    dex
    bmi C_Out
    lda Most,x
    cmp #2
    bcc C_Upper
    bcs C_Cur
C_Lower
    inx
    cpx #4
    bcs C_Open
    lda Most,x
    cmp #2
    bcc C_Lower
C_Cur
    stx CUR
    bcs C_Beep
C_Next
    lda Most,x
    cmp #2
    bcc C_Out
    inc VALS,x
    lda VALS,x
    cmp Most,x
    bcc C_Beep
    lda #0
    beq C_Set
C_Back
    cpx #4
    bcs C_Out
    lda Most,x
    cmp #2
    bcc C_Out
    dec VALS,x
    bpl C_Beep
    lda Most,x
    sec
    sbc #1
C_Set
    sta VALS,x
C_Beep
    lda #12
    sta AUDF0
    lda #4
    sta AUDC0
    sta BEEP
C_Out
    rts

    PIECE 5
; --- the figures go to and fro, the second behind the first ---
March
    lda BACKW
    bne H_Left
    inc WALK
    lda WALK
    cmp FarEnd
    bcc H_Where
    lda #8
    bne H_Turn
H_Left
    dec WALK
    bne H_Where
    lda #0
H_Turn
    sta BACKW
H_Where
    lda WALK
    sta XB
    clc
    adc Apart
    sta XA
    lda BACKW
    and TurnsA
    sta REFP0
    lda BACKW
    and TurnsB
    sta REFP1
    lda SizeA
    sta NUSIZ0
    lda SizeB
    sta NUSIZ1
    lda TICK            ; which frame of the walk
    lsr
    lsr
    lsr
    and Frames
    asl
    tax
    lda ShapeA,x
    sta SA
    lda ShapeA+1,x
    sta SA+1
    lda ShapeB,x
    sta SB
    lda ShapeB+1,x
    sta SB+1
    rts

; --- the game's number, as dots in DIG ---
Number
    ldx VALS
    inx
    txa
    ldx #0              ; hundreds
    sec
    sbc #100
    bcs U_Big
    adc #100
    ldx #10             ; a space (and the carry is set)
    bne U_Tens
U_Big
    ldx #1
U_Tens
    stx TMP
    ldy #0              ; tens
U_Ten
    cmp #10
    bcc U_Units
    sbc #10
    iny
    bne U_Ten
U_Units
    sta TMP2
    cpx #10
    bne U_Show
    cpy #0              ; below 100: the tens go first, or the units if there are none
    beq U_One
    sty TMP
    ldy TMP2
    ldx #10
    stx TMP2
    bne U_Show          ; tens, units, space
U_One
    lda TMP2
    sta TMP
    ldy #10
    sty TMP2
U_Show
    lda Times5,y        ; the columns are: space and TMP, then Y and TMP2
    pha
    ldy TMP
    ldx Times5,y
    ldy #0
U_A lda Digits,x
    sta DIG,y
    inx
    iny
    cpy #5
    bne U_A
    pla
    tax
U_B lda Digits,x
    asl
    asl
    asl
    asl
    asl
    sta DIG,y
    inx
    iny
    cpy #10
    bne U_B
    ldy TMP2
    ldx Times5,y
    ldy #5
U_C lda Digits,x
    asl
    ora DIG,y
    sta DIG,y
    inx
    iny
    cpy #10
    bne U_C
    rts
Times5 .byte 0,5,10,15,20,25,30,35,40,45,50

    PIECE 6
; --- line X of the menu: its colour, and where its six columns of dots are ---
Words
    ldy Kind,x
    lda KindVal,y
    bmi W_Plain
    cmp CUR
    bne W_Plain
    lda Bright
    bne W_Col
W_Plain
    lda Dull
    cpy #6
    bne W_Col
    lda Hinted          ; FIRE STARTS comes and goes, or takes turns
    bne W_Hint
    lda TICK
    and #$20
    beq W_Col
W_Hint
    lda Hint
W_Col
    sta COLUP0
    sta COLUP1
    cpy #1
    beq W_Game
    cpy #2
    beq W_Name
    sty TMP
    ldx #0              ; which word: 0 FIRE STARTS, 1 to 6 the switches, 7 nothing, 8 DOWN: HELP
    cpy #6
    bne W_Other
    lda Hinted
    beq W_Word
    lda TICK
    and #$40
    beq W_Word
    ldx #8
    bne W_Word
W_Other
    ldx #7
    cpy #0
    beq W_Word
    tya                 ; 3, 4, 5: the words 1, 3, 5, and one more for A
    asl
    sbc #4              ; (the carry is clear)
    ldx KindVal,y
    clc
    adc VALS,x
    tax
W_Word
    lda WordHi,x
    tay
    lda WordLo,x
W_Six                   ; six columns in a row, from A and Y
    sty P+1
    sty P+3
    sty P+5
    sty P+7
    sty P+9
    sty P+11
    sta P
    clc
    adc #5
    sta P+2
    adc #5
    sta P+4
    adc #5
    sta P+6
    adc #5
    sta P+8
    adc #5
    sta P+10
    rts
W_Name
    ldx VALS
NameHi ldy Par,x        ; (make.js sets these two addresses)
NameLo lda Par,x
    jmp W_Six
W_Game
    lda #>Blank
    sta P+1
    sta P+3
    sta P+5
    sta P+11
    lda #0
    sta P+7
    sta P+9
    lda #<Blank
    sta P
    sta P+10
    lda #<GA
    sta P+2
    lda #<ME
    sta P+4
    lda #<DIG
    sta P+6
    lda #<DIG+5
    sta P+8
    rts

    PIECE 7
Skip
    sta WSYNC
    dex
    bne Skip
    rts

; --- put sprite X at dot A ---
Place
    sec
    sta WSYNC
P_Step sbc #15
    bcs P_Step
    eor #7
    asl
    asl
    asl
    asl
    sta HMP0,x
    sta RESP0,x
    rts

Sound
    lda BEEP
    beq B_Off
    dec BEEP
B_Off
    sta AUDV0
    rts

; which screen comes after a press on the page or the code. Y holds the stick
Turn
    lda #0
    sta IDLE
    ldx HELP
    cpx #4
    beq T_To            ; the code came by itself: to the title
    lda Home
    cpx #3
    beq T_To            ; the code: back to the page, if there is one
    tya
    and #$20
    bne T_Title
    lda Shows           ; down, on the page: to the code, if there is one
    cmp #3
    beq T_To
T_Title
    lda #0
T_To
    sta HELP
    rts

; --- one line of letters, ten TV lines ---
Letters
L_Row
    REPEAT 2
    ldy CNT
    lda (P),y
    sta GRP0
    sta WSYNC
    lda (P+2),y
    sta GRP1
    lda (P+4),y
    sta GRP0
    lda (P+6),y
    sta TMP2
    lda (P+10),y
    tax
    lda (P+8),y
    tay
    lda TMP2
    sta GRP1
    sty GRP0
    stx GRP1
    sta GRP0
    REPEND
    dec CNT
    bpl L_Row
    lda #0
    sta WSYNC
    sta GRP0
    sta GRP1
    sta GRP0
    sta GRP1
    rts

; --- how to play: ten lines of about 24 letters, 96 dots across ---
; The sprites are three copies each. One TV line shows every other strip of eight dots, and
; the next, moved along by eight, shows the rest, so nothing flickers. HMOVE at the very end
; of a line moves things eight dots further left than it would anywhere else, and that takes
; them back. This is how the lab kit and the Fortune Machines do it, less their colours for
; every row: here a line of words has one, which leaves time to count its five rows.
; make.js fills in the twelve addresses H_0 to H_11, each a strip of fifty bytes.
    PIECE 8
Help
    lda #0
    sta VDELP0
    sta VDELP1
    tax
    lda #35
    jsr Place
    inx
    lda #51
    jsr Place
    sta WSYNC
    sta HMOVE
    lda #6
    sta NUSIZ0
    sta NUSIZ1
    ldy #49
H_Wait lda INTIM
    bne H_Wait
    sta HMCLR
    sta WSYNC
    sta VBLANK
    ldx #9
H_Line stx ROW
    lda Gap,x
    tax
    jsr Skip
    ldx ROW
    lda Ink,x
    sta COLUP0
    sta COLUP1
    lda #5
    sta CNT
    sta WSYNC
H_Row
H_0 lda Par,y           ; 4
    sta GRP0            ; 7
H_2 lda Par,y           ; 11
    sta GRP1            ; 14
H_8 ldx Par,y           ; 18
    jsr H_Rest          ; 30
    bit TMP             ; 33
H_4 lda Par,y           ; 37
    sta GRP0            ; 40
H_6 lda Par,y           ; 44
    sta GRP1            ; 47
    stx GRP0            ; 50
H_10 lda Par,y          ; 54
    sta GRP1            ; 57
    lda #$80            ; 59
    sta HMP0            ; 62
    sta HMP1            ; 65
    sta WSYNC
    sta HMOVE           ; 3
H_1 lda Par,y           ; 7
    sta GRP0            ; 10
H_3 lda Par,y           ; 14
    sta GRP1            ; 17
H_9 ldx Par,y           ; 21
    bit TMP             ; 24
    lda #0              ; 26
    sta HMP0            ; 29: these may not change for 24 cycles after HMOVE
    sta HMP1            ; 32
    nop                 ; 34
    nop                 ; 36
H_5 lda Par,y           ; 40
    sta GRP0            ; 43
H_7 lda Par,y           ; 47
    sta GRP1            ; 50
    stx GRP0            ; 53
H_11 lda Par,y          ; 57
    sta GRP1            ; 60
    dey                 ; 62
    bit TMP             ; 65
    dec CNT             ; 70: is that the fifth row? The flag has to last until the branch
    sta HMOVE           ; 73
    bne H_Row           ; 76, the next line's 0
    lda #0
    sta GRP0
    sta GRP1
    ldx ROW
    dex
    bmi H_Done
    jmp H_Line
H_Done
    ldx #4
    jsr Skip
    jmp Low
H_Rest rts
Gap .byte 13,4,4,12,4,4,12,4,4,15       ; TV lines above each, from the bottom one up
Ink ds 10                               ; and their colours

; --- a QR code, for a phone: 25 squares by 25, each 4 dots by 6 TV lines, or 33 by 33, each 4 by 5 ---
; Dark squares on a white card, all in the playfield, so it is steady and large. make.js fills
; in the addresses Q_0 to Q_3, each a strip of rows. It also sets the numbers at QAbove,
; QRows, QHigh and QLeft, and for the larger code puts lda Par,x at Q_4, which takes as long.
    PIECE 9
Code
    lda #$0E
    sta COLUPF
Q_Wait lda INTIM
    bne Q_Wait
    sta WSYNC
    sta VBLANK
QAbove ldx #2
    jsr Skip
QRows ldx #30
Q_Row
QHigh ldy #6
Q_Line sta WSYNC
QLeft lda #$80          ; 2: the card's left edge
    sta PF0             ; 5
Q_0 lda Par,x           ; 9
    sta PF1             ; 12
Q_1 lda Par,x           ; 16
    sta PF2             ; 19
    nop                 ; 21
    nop                 ; 23
    nop                 ; 25
    nop                 ; 27
Q_2 lda Par,x           ; 31
    sta PF0             ; 34: the left one has gone by at 28
Q_3 lda Par,x           ; 38
    nop                 ; 40
    sta PF1             ; 43: gone by at 39, and wanted at 55
    nop                 ; 45
    nop                 ; 47
Q_4 lda #$0F            ; 49: the right edge
    nop                 ; 51
    sta PF2             ; 54: gone by at 50, and wanted at 65
    dey                 ; 56
    bne Q_Line          ; 59
    dex                 ; 61
    bpl Q_Row           ; 64
    sta WSYNC
    lda #0
    sta PF0
    sta PF1
    sta PF2
    sta WSYNC
    jmp Low
End
