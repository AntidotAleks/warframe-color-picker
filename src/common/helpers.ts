import {MatchedColor} from "../components/Suggestions";
import {Palette} from "./Palette";
import Color, {ColorInstance} from "color";

const getDistances = (colorToCompare: string, palettes: Palette[]) => {
  const target = Color(colorToCompare);
  return palettes.map(palette => {
    return palette.colors.map((color) => {
      const currentPosition = color.position
      const distance = colorDistance(target, Color(color.hex))
      return {
        distance,
        color: color.hex,
        position: currentPosition,
        paletteName: palette.name,
        uid: `${distance}${JSON.stringify(currentPosition)}${palette.name}`
      } as MatchedColor
    })
  })
}

export const findClosestColors = (colorToCompare: string, palettes: Palette[], limit: number): MatchedColor[] => {
  const distances = getDistances(colorToCompare, palettes)
  return distances.flat(1)
    .sort((a: MatchedColor, b: MatchedColor) => a.distance - b.distance)
    .slice(0, limit)
}

const colorDistance = (color1: ColorInstance, color2: ColorInstance): number => {
  try {
    const [l1, a1, b1] = (color1 as any).oklab().array();
    const [l2, a2, b2] = (color2 as any).oklab().array();
    return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 5; // *5 is close enough to rgb Delta
  } catch {
    const [r1, g1, b1] = color1.rgb().array();
    const [r2, g2, b2] = color2.rgb().array();
    return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
  }
};

export const convertColorsToExportString = (paletteColors: string[]) => {

  return paletteColors.reduce((prev, current) => (
    current === "" ? prev + "#" : prev + Color(current).hex()
  ), "")
}


export const convertExportStringToColors = (exportString: string) => {

  const paletteColors = exportString.split('#').slice(1)
  if (paletteColors.length !== 48) throw Error("Palette colors length is not equal 48.")

  const regexp = /^([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/i

  return paletteColors.map((color) => {
    if (color === "")
      return ""
    else if (color.match(regexp))
      return "#" + color
    else
      throw Error(`Color "${color}" in given string is not valid.`)
  })

}


export const colorsFromImage = (image: HTMLImageElement): string[] => {
  const canvas = document.createElement("canvas")
  canvas.width = image.width as number
  canvas.height = image.height as number
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("canvas is not loaded")

  ctx.drawImage(image, 0, 0)
  const width = image.width as number
  const height = image.height as number

  const yStep = height / 6
  const yOffset = yStep / 2

  const xStep = width / 2
  const xOffset = xStep / 2

  let colors: string[] = []

  for (let i = 0; i < 4; i++) {
    const y = yStep * i + yOffset

    colors.push(Color(ctx.getImageData(xStep, y, 1, 1).data, "rgb").hex())
  }

  for (let i = 4; i < 6; i++) {
    const y = yStep * i + yOffset
    for (let j = 0; j < 2; j++) {
      const x = xStep * j + xOffset
      colors.push(Color(ctx.getImageData(x, y, 1, 1).data, "rgb").hex())
    }
  }
  canvas.remove()
  return colors
}

interface ShortenTextOptions {
  saveFormat: boolean
}

export const shortenText = (text: string, length: number, options: Partial<ShortenTextOptions> = {}) => {
  if (text.length <= length) return text

  const formatLabel = text.lastIndexOf(".") !== -1 ? text.substring(text.lastIndexOf(".") - 3) : ""
  const cutLength = options.saveFormat ? length - formatLabel.length : length
  const firstPart = text.substring(0, cutLength)
  return `${firstPart.trim()}.${options.saveFormat ? formatLabel : ""}`
}

export const stringEllipsis = (str: string, length: number) => {
    return str.slice(0, length - 1).trim() + (str.length > length ? "…" : "")
}
