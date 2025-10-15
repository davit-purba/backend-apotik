import Slider from "../models/SliderModel.js";

export const getSliders = async (req, res) => {
  try {
    const sliders = await Slider.findAll();

    const slidersWithImageUrl = sliders.map(slider => {
    const { image, ...sliderData } = slider.toJSON();
    const imageUrlArray = image.split(',').map(img => `${img}`);

      return {
          ...sliderData,
          imageUrl: imageUrlArray
        };
      });


    res.status(200).json({
      msg: "Sliders List",
      status_code: 200,
      sliders: sliders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }

};

export const createSlider = async (req, res) => {
  try {
    const {
      number,
    } = req.body;

    // Check if product with the same name already exists
    const existingSlider = await Slider.findOne({ where: { number } });
    if (existingSlider) {
      return res.status(400).json({
        msg: "Slider with the same number already exists",
        status_code: 400,
      });
    }


    const imagePaths = req.files.map((file) => file.path);

    if (

      !number ||
      imagePaths.length === 0
    ) {
      return res.status(400).json({
        msg: "All fields are required",
        status_code: 400,
      });
    }

    const slider = await Slider.create({
      number,
      image: imagePaths.join(","), // Include the image in the product creation
    });

    res.status(201).json({
      msg: "Slider created successfully",
      status_code: 201,
      slider: slider,
    });
  } catch (error) {
    console.error("Error creating slider:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


export const deleteSlider = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await Slider.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({
        msg: "Slider not found or already deleted",
        status_code: 404,
      });
    }

    res.status(200).json({
      msg: "Slider deleted successfully",
      status_code: 200,
    });
  } catch (error) {
    console.error("Error deleting Slider:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};