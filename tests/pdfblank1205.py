# 量 PDF 每頁內容區（扣頁首頁尾）最後一列有字的位置 → 空白比例
import sys, pymupdf as fitz
d=fitz.open(sys.argv[1]);worst=[]
for i,pg in enumerate(d):
    pix=pg.get_pixmap(dpi=40,colorspace=fitz.csGRAY);w,h=pix.width,pix.height;s=pix.samples
    top=int(h*17/297)+2;bot=int(h*(297-15)/297)-2;last=top
    for y in range(top,bot):
        row=s[y*w:(y+1)*w]
        if sum(1 for v in row if v<170)>2:last=y
    blank=(bot-last)/(bot-top);worst.append((round(blank,2),i+1))
print('pages',len(d),'blank>40%:',[p for b,p in worst if b>0.4 and p<len(d)],'per page',[b for b,p in worst])
