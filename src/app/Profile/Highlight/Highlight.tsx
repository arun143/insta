"use client"
import React,{useState,useRef,useEffect} from 'react'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import '../../Home/Story/StoryCarousel.css'
import {useGetMyStoryHighlightQuery} from '../../store/api/GetMyStoryHighlight'
import Cookies from "js-cookie"
import AddHighlight from './AddHighlight'

function Highlight() {
    const token = Cookies.get("Snapta_auth_token")
    const {data:MyStoryHighlight,refetch:HighlightRefetch} = useGetMyStoryHighlightQuery({token:token || ""})

    const [openAddHighlight,setOpenHighlight] = useState(false)

    const story_highlight = MyStoryHighlight?.story_hightlight
    console.log("Highlights @@@",story_highlight)

    const users = [
        { src: '/assets/UserImage.png', name: "India" },
        { src: '/assets/S2.png', name: "Family" },
        { src: '/assets/S3.png', name: "Family" },
        { src: '/assets/S4.png', name: "Friends" },
        { src: '/assets/S5.png', name: "Canada" },
        { src: '/assets/S6.png', name: "India" },
        // { src: '/assets/S7.png', name: "India" },
    ];

    const sliderRef = useRef<Slider | null>(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [slidesToShow, setSlidesToShow] = useState(6);
    const [isAutoplaying, setIsAutoplaying] = useState(true);
  
    useEffect(() => {
      const handleResize = () => {
        let newSlidesToShow = 6;
        if (window.innerWidth <= 400) newSlidesToShow = 3;
        else if (window.innerWidth <= 640) newSlidesToShow = 4;
        else if (window.innerWidth <= 768) newSlidesToShow = 5;
        else if (window.innerWidth <= 1280) newSlidesToShow = 6;
        else if (window.innerWidth <= 1380) newSlidesToShow = 7;
        else newSlidesToShow = 8;
  
        setSlidesToShow(Math.min(newSlidesToShow, users.length + 1)); // +1 for "Your Story"
      };
  
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, [users]);
  
    useEffect(() => {
      if (currentSlide >= users.length - slidesToShow) {
        setIsAutoplaying(false);
      } else {
        setIsAutoplaying(true);
      }
    }, [currentSlide, slidesToShow]);

    const settings = {
        dots: false,
        infinite: false,
        speed: 1000,
        autoplay: isAutoplaying,
        autoplaySpeed: 3000,
        slidesToShow: slidesToShow,
        slidesToScroll: 1,
        variableWidth: true, // Ensures left alignment
        beforeChange: (_oldIndex: number, newIndex: number) => setCurrentSlide(newIndex),
        responsive: [
          { breakpoint: 1024, settings: { slidesToShow: slidesToShow } },
          { breakpoint: 768, settings: { slidesToShow: slidesToShow } },
          { breakpoint: 640, settings: { slidesToShow: slidesToShow } },
          { breakpoint: 400, settings: { slidesToShow: slidesToShow } },
        ],
      };
  return (
       <>
       <div className="slider-container w-[750px]">
            <Slider ref={(slider) => (sliderRef.current = slider)} {...settings} className="py-4">
             

              {story_highlight?.map((story, index) => (
                <div className="mx-2 w-[90px]" key={index}>
                  <div className="flex items-center justify-center w-full">
                    <button className="relative w-20 h-20 flex">
                      <img src="/assets/highlight_border.png" alt="Dotted border" className="absolute inset-0 w-full h-full" />
                      <img src={story.url} alt="User" className="absolute inset-0 rounded-full m-auto h-[68px] w-[68px]" />
                    </button>
                  </div>
                  <p className="text-center font-gilroy_md text-[#3A3333] text-xs pt-2">{story.title}</p>
                </div>
              ))}
            </Slider>
          </div>

          {openAddHighlight && 
          <AddHighlight onClose={() => setOpenHighlight(false)}/>}
        </>
  )
}

export default Highlight
